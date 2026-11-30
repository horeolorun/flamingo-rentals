import { NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import {
  allocateBundleItemTotals,
  checkListingAvailability,
  parseBookingDate,
  releaseConsumedCheckoutSession,
  verifyAndConsumeCheckoutSession,
} from "@/app/lib/booking";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Please sign in to verify your payment." },
        { status: 401 }
      );
    }

    if (currentUser.role !== "CUSTOMER") {
      return NextResponse.json(
        { message: "Only customer accounts can verify booking payments." },
        { status: 403 }
      );
    }

    let body: { checkoutReference?: unknown; providerReference?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const checkoutReference =
      typeof body.checkoutReference === "string"
        ? body.checkoutReference.trim()
        : "";
    const providerReference =
      typeof body.providerReference === "string"
        ? body.providerReference.trim()
        : undefined;

    if (!checkoutReference) {
      return NextResponse.json(
        { message: "Checkout reference is required." },
        { status: 400 }
      );
    }

    const verification = await verifyAndConsumeCheckoutSession({
      checkoutReference,
      providerReference,
      userId: currentUser.id,
    });

    if (!verification.ok) {
      return NextResponse.json(
        { message: verification.message },
        { status: verification.status }
      );
    }

    const { session, paymentReference } = verification;
    const sessionBundles = session.bundles ?? [];

    try {
      const createdBookings = await db.$transaction(async (tx) => {
        const cartItemIds = session.items.map((item) => item.cartItemId);
        const cartBundleIds = sessionBundles.map((b) => b.cartBundleId);

        // Re-verify cart items still exist and match the verified checkout snapshot
        const currentCartItems =
          cartItemIds.length > 0
            ? await tx.cartItem.findMany({
                where: {
                  id: { in: cartItemIds },
                  cartId: session.cartId,
                },
                include: {
                  listing: {
                    select: {
                      id: true,
                      title: true,
                      priceKobo: true,
                      vendorProfileId: true,
                      status: true,
                      isAvailable: true,
                    },
                  },
                },
              })
            : [];

        const currentCartBundles =
          cartBundleIds.length > 0
            ? await tx.cartBundle.findMany({
                where: {
                  id: { in: cartBundleIds },
                  cartId: session.cartId,
                },
                include: {
                  vendorBundle: {
                    select: {
                      id: true,
                      status: true,
                    },
                  },
                  items: {
                    include: {
                      listing: {
                        select: {
                          id: true,
                          title: true,
                          priceKobo: true,
                          vendorProfileId: true,
                          status: true,
                          isAvailable: true,
                        },
                      },
                    },
                  },
                },
              })
            : [];

        if (
          currentCartItems.length !== session.items.length ||
          currentCartBundles.length !== sessionBundles.length
        ) {
          throw new Error("CART_CHANGED");
        }

        type DemandEntry = {
          label: string;
          listingId: string;
          startDate: Date;
          endDate: Date;
          quantity: number;
        };

        const demandEntries: DemandEntry[] = [];

        for (const item of currentCartItems) {
          const startDate = parseBookingDate(item.startDate);
          const endDate = parseBookingDate(item.endDate);

          if (!startDate || !endDate) {
            throw new Error("MISSING_DATES");
          }

          demandEntries.push({
            label: item.listing.title,
            listingId: item.listingId,
            startDate,
            endDate,
            quantity: item.quantity,
          });
        }

        const bundleSnapshotMap = new Map(
          sessionBundles.map((b) => [b.cartBundleId, b])
        );

        for (const bundle of currentCartBundles) {
          const snapshot = bundleSnapshotMap.get(bundle.id);
          if (!snapshot) {
            throw new Error("CART_CHANGED");
          }
          const startDate = parseBookingDate(snapshot.startDate);
          const endDate = parseBookingDate(snapshot.endDate);
          if (!startDate || !endDate) {
            throw new Error("MISSING_DATES");
          }

          for (const entry of bundle.items) {
            demandEntries.push({
              label: `${bundle.title} (${entry.listing.title})`,
              listingId: entry.listingId,
              startDate,
              endDate,
              quantity: entry.quantity * bundle.quantity,
            });
          }
        }

        // Recheck availability & inventory inside transaction before confirming PAID bookings
        for (const demand of demandEntries) {
          const combinedQtyForRange = demandEntries.reduce((sum, other) => {
            if (other.listingId !== demand.listingId) return sum;
            if (
              other.startDate.getTime() <= demand.endDate.getTime() &&
              other.endDate.getTime() >= demand.startDate.getTime()
            ) {
              return sum + other.quantity;
            }
            return sum;
          }, 0);

          const availability = await checkListingAvailability(tx, {
            listingId: demand.listingId,
            startDate: demand.startDate,
            endDate: demand.endDate,
            quantity: combinedQtyForRange,
          });

          if (!availability.available) {
            throw new Error(
              `AVAILABILITY_CONFLICT:${demand.label}: ${
                availability.reason || "No longer available."
              }`
            );
          }
        }

        const bookings = [];

        for (const item of currentCartItems) {
          const startDate = parseBookingDate(item.startDate)!;
          const endDate = parseBookingDate(item.endDate)!;
          const totalPriceKobo = item.listing.priceKobo * item.quantity;

          const booking = await tx.booking.create({
            data: {
              customerId: currentUser.id,
              vendorProfileId: item.listing.vendorProfileId,
              listingId: item.listingId,
              startDate,
              endDate,
              quantity: item.quantity,
              totalPriceKobo,
              status: "PAID",
            },
          });

          bookings.push(booking);
        }

        for (const bundle of currentCartBundles) {
          const snapshot = bundleSnapshotMap.get(bundle.id)!;
          const startDate = parseBookingDate(snapshot.startDate)!;
          const endDate = parseBookingDate(snapshot.endDate)!;
          const bundleLineTotal = bundle.packagePriceKobo * bundle.quantity;
          const allocations = allocateBundleItemTotals(
            bundleLineTotal,
            bundle.items.map((entry) => ({
              quantity: entry.quantity,
              unitPriceKobo: entry.unitPriceKobo,
            }))
          );

          for (let i = 0; i < bundle.items.length; i++) {
            const entry = bundle.items[i];
            const totalItemQty = entry.quantity * bundle.quantity;
            const allocatedPriceKobo = allocations[i] ?? 0;

            const booking = await tx.booking.create({
              data: {
                customerId: currentUser.id,
                vendorProfileId: entry.listing.vendorProfileId,
                listingId: entry.listingId,
                startDate,
                endDate,
                quantity: totalItemQty,
                totalPriceKobo: allocatedPriceKobo,
                status: "PAID",
              },
            });

            bookings.push(booking);
          }
        }

        if (cartItemIds.length > 0) {
          await tx.cartItem.deleteMany({
            where: {
              id: { in: cartItemIds },
              cartId: session.cartId,
            },
          });
        }

        if (cartBundleIds.length > 0) {
          await tx.cartBundle.deleteMany({
            where: {
              id: { in: cartBundleIds },
              cartId: session.cartId,
            },
          });
        }

        return bookings;
      });

      return NextResponse.json(
        {
          message: "Payment verified and booking confirmed.",
          data: {
            paymentReference,
            bookings: createdBookings,
          },
        },
        { status: 201 }
      );
    } catch (txError) {
      if (txError instanceof Error) {
        if (txError.message === "CART_CHANGED") {
          releaseConsumedCheckoutSession(checkoutReference);
          return NextResponse.json(
            {
              message:
                "Your cart changed during checkout. Please review your cart and try again.",
            },
            { status: 409 }
          );
        }
        if (txError.message === "MISSING_DATES") {
          releaseConsumedCheckoutSession(checkoutReference);
          return NextResponse.json(
            {
              message:
                "One or more items are missing required booking dates.",
            },
            { status: 400 }
          );
        }
        if (txError.message.startsWith("AVAILABILITY_CONFLICT:")) {
          return NextResponse.json(
            {
              message: txError.message.replace(
                "AVAILABILITY_CONFLICT:",
                ""
              ),
            },
            { status: 409 }
          );
        }
      }
      throw txError;
    }
  } catch (error) {
    console.error("Payment verification API error:", error);

    return NextResponse.json(
      { message: "Could not verify payment and confirm booking." },
      { status: 500 }
    );
  }
}
