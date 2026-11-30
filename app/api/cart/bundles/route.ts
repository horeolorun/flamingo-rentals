import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAppCookieOptions } from "@/app/lib/cookies";
import { db, ensureSampleVendors } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import {
  checkBundleAvailability,
  GUEST_CART_COOKIE_NAME,
  parseBookingDate,
} from "@/app/lib/booking";

export const runtime = "nodejs";

const GUEST_CART_DURATION_SECONDS = 30 * 24 * 60 * 60;

type AddBundleToCartBody = {
  vendorBundleId?: unknown;
  quantity?: unknown;
  startDate?: unknown;
  endDate?: unknown;
};

export async function POST(request: Request) {
  try {
    await ensureSampleVendors();

    let body: AddBundleToCartBody;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const vendorBundleId =
      typeof body.vendorBundleId === "string"
        ? body.vendorBundleId.trim()
        : "";
    const quantity = body.quantity === undefined ? 1 : body.quantity;

    if (!vendorBundleId) {
      return NextResponse.json(
        { message: "A package ID is required." },
        { status: 400 }
      );
    }

    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return NextResponse.json(
        { message: "Quantity must be between 1 and 99." },
        { status: 400 }
      );
    }

    const hasStart =
      body.startDate !== undefined &&
      body.startDate !== null &&
      body.startDate !== "";
    const hasEnd =
      body.endDate !== undefined &&
      body.endDate !== null &&
      body.endDate !== "";

    if (hasStart !== hasEnd) {
      return NextResponse.json(
        {
          message: "Both event start and end dates must be provided together.",
        },
        { status: 400 }
      );
    }

    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (hasStart && hasEnd) {
      startDate = parseBookingDate(body.startDate);
      endDate = parseBookingDate(body.endDate);

      if (!startDate || !endDate) {
        return NextResponse.json(
          { message: "Please provide valid booking dates." },
          { status: 400 }
        );
      }

      if (endDate.getTime() < startDate.getTime()) {
        return NextResponse.json(
          { message: "End date cannot be before the start date." },
          { status: 400 }
        );
      }
    }

    const currentUser = await getCurrentUser();
    const cookieStore = await cookies();

    if (currentUser && currentUser.role !== "CUSTOMER") {
      return NextResponse.json(
        { message: "Only customer accounts can add packages to a cart." },
        { status: 403 }
      );
    }

    let guestId: string | undefined;
    let newGuestId: string | null = null;

    if (!currentUser) {
      guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;
      if (!guestId) {
        guestId = randomBytes(32).toString("hex");
        newGuestId = guestId;
      }
    }

    const bundle = await db.vendorBundle.findFirst({
      where: {
        id: vendorBundleId,
        status: "ACTIVE",
        vendorProfile: {
          is: {
            kycStatus: "VERIFIED",
            user: {
              is: {
                role: "VENDOR",
                status: "ACTIVE",
              },
            },
          },
        },
        items: {
          some: {},
          every: {
            listing: {
              status: "ACTIVE",
              isAvailable: true,
            },
          },
        },
      },
      include: {
        items: {
          include: {
            listing: {
              select: {
                id: true,
                title: true,
                priceKobo: true,
                totalQuantity: true,
              },
            },
          },
        },
      },
    });

    if (!bundle || bundle.items.length === 0) {
      return NextResponse.json(
        { message: "This package is unavailable or no longer active." },
        { status: 404 }
      );
    }

    let maxPackages = 99;
    for (const item of bundle.items) {
      const stock = Math.max(1, item.listing.totalQuantity ?? 1);
      maxPackages = Math.min(
        maxPackages,
        Math.floor(stock / Math.max(1, item.quantity))
      );
    }

    if (quantity > maxPackages) {
      return NextResponse.json(
        {
          message: `Only ${maxPackages} ${
            maxPackages === 1 ? "package" : "packages"
          } available with current inventory.`,
        },
        { status: 409 }
      );
    }

    if (startDate && endDate) {
      const availability = await checkBundleAvailability(db, {
        bundleId: vendorBundleId,
        startDate,
        endDate,
        quantity,
      });

      if (!availability.available) {
        return NextResponse.json(
          {
            message:
              availability.reason ||
              "This package is unavailable for the selected dates.",
          },
          { status: 409 }
        );
      }
    }

    const result = await db.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: currentUser
          ? { userId: currentUser.id }
          : { guestId: guestId! },
        update: {},
        create: currentUser
          ? { userId: currentUser.id }
          : { guestId: guestId! },
      });

      const existingBundle = await tx.cartBundle.findFirst({
        where: {
          cartId: cart.id,
          type: "VENDOR",
          vendorBundleId: bundle.id,
        },
      });

      if (existingBundle) {
        const newQuantity = existingBundle.quantity + quantity;
        if (newQuantity > 99) {
          throw new Error("CART_QUANTITY_LIMIT");
        }
        if (newQuantity > maxPackages) {
          throw new Error("INSUFFICIENT_INVENTORY");
        }

        if (startDate && endDate) {
          const recheck = await checkBundleAvailability(tx, {
            bundleId: bundle.id,
            startDate,
            endDate,
            quantity: newQuantity,
          });
          if (!recheck.available) {
            throw new Error("INSUFFICIENT_INVENTORY");
          }
        }

        const updated = await tx.cartBundle.update({
          where: { id: existingBundle.id },
          data: {
            quantity: newQuantity,
            title: bundle.title,
            packagePriceKobo: bundle.priceKobo,
          },
        });

        return { cartBundle: updated, created: false };
      }

      const createdBundle = await tx.cartBundle.create({
        data: {
          cartId: cart.id,
          type: "VENDOR",
          vendorBundleId: bundle.id,
          title: bundle.title,
          packagePriceKobo: bundle.priceKobo,
          quantity,
          isSelected: true,
          items: {
            create: bundle.items.map((item) => ({
              listingId: item.listingId,
              quantity: item.quantity,
              unitPriceKobo: item.listing.priceKobo,
            })),
          },
        },
      });

      return { cartBundle: createdBundle, created: true };
    });

    const response = NextResponse.json(
      {
        message: result.created
          ? "Package added to cart successfully."
          : "Package quantity updated in cart.",
        data: {
          id: result.cartBundle.id,
          vendorBundleId: result.cartBundle.vendorBundleId,
          title: result.cartBundle.title,
          packagePriceKobo: result.cartBundle.packagePriceKobo,
          quantity: result.cartBundle.quantity,
          lineTotalKobo:
            result.cartBundle.packagePriceKobo * result.cartBundle.quantity,
        },
      },
      { status: result.created ? 201 : 200 }
    );

    if (newGuestId) {
      const cookieOptions = await getAppCookieOptions(request);
      response.cookies.set(GUEST_CART_COOKIE_NAME, newGuestId, {
        ...cookieOptions,
        maxAge: GUEST_CART_DURATION_SECONDS,
      });
    }

    return response;
  } catch (error) {
    if (error instanceof Error && error.message === "CART_QUANTITY_LIMIT") {
      return NextResponse.json(
        { message: "You cannot add more than 99 of the same package." },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      error.message === "INSUFFICIENT_INVENTORY"
    ) {
      return NextResponse.json(
        {
          message:
            "Not enough inventory is available for this package on the selected dates.",
        },
        { status: 409 }
      );
    }

    console.error("Add bundle to cart API error:", error);
    return NextResponse.json(
      { message: "Could not add package to cart." },
      { status: 500 }
    );
  }
}
