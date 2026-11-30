import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import {
  buildCartSummary,
  checkBundleAvailability,
  GUEST_CART_COOKIE_NAME,
  parseBookingDate,
} from "@/app/lib/booking";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ cartBundleId: string }>;
};

async function getCartId() {
  const currentUser = await getCurrentUser();
  const cookieStore = await cookies();

  if (currentUser && currentUser.role !== "CUSTOMER") {
    return {
      error: "Only customer accounts can manage a cart.",
      status: 403,
    };
  }

  if (currentUser) {
    const cart = await db.cart.findUnique({
      where: { userId: currentUser.id },
      select: { id: true },
    });

    return { cartId: cart?.id ?? null };
  }

  const guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;
  if (!guestId) {
    return { cartId: null };
  }

  const cart = await db.cart.findUnique({
    where: { guestId },
    select: { id: true },
  });

  return { cartId: cart?.id ?? null };
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { cartBundleId } = await context.params;
    const body = await request.json();

    const hasQuantity = Object.prototype.hasOwnProperty.call(body, "quantity");
    const hasSelection = Object.prototype.hasOwnProperty.call(
      body,
      "isSelected"
    );
    const hasStartDate = Object.prototype.hasOwnProperty.call(
      body,
      "startDate"
    );
    const hasEndDate = Object.prototype.hasOwnProperty.call(body, "endDate");

    if (!hasQuantity && !hasSelection && !hasStartDate && !hasEndDate) {
      return NextResponse.json(
        { message: "Provide quantity, selection, or dates to update." },
        { status: 400 }
      );
    }

    if (
      hasQuantity &&
      (typeof body.quantity !== "number" ||
        !Number.isInteger(body.quantity) ||
        body.quantity < 1 ||
        body.quantity > 99)
    ) {
      return NextResponse.json(
        { message: "Quantity must be between 1 and 99." },
        { status: 400 }
      );
    }

    if (hasSelection && typeof body.isSelected !== "boolean") {
      return NextResponse.json(
        { message: "Selection must be true or false." },
        { status: 400 }
      );
    }

    if (hasStartDate !== hasEndDate) {
      return NextResponse.json(
        {
          message: "Both event start and end dates must be provided together.",
        },
        { status: 400 }
      );
    }

    const cartAccess = await getCartId();
    if ("error" in cartAccess) {
      return NextResponse.json(
        { message: cartAccess.error },
        { status: cartAccess.status }
      );
    }

    if (!cartAccess.cartId) {
      return NextResponse.json({ message: "Cart not found." }, { status: 404 });
    }

    const existingBundle = await db.cartBundle.findFirst({
      where: {
        id: cartBundleId,
        cartId: cartAccess.cartId,
      },
      include: {
        items: {
          include: {
            listing: {
              select: {
                id: true,
                totalQuantity: true,
              },
            },
          },
        },
      },
    });

    if (!existingBundle) {
      return NextResponse.json(
        { message: "Cart package not found." },
        { status: 404 }
      );
    }

    const nextQuantity = hasQuantity
      ? body.quantity
      : existingBundle.quantity;

    if (hasStartDate && hasEndDate && body.startDate && body.endDate) {
      const startDate = parseBookingDate(body.startDate);
      const endDate = parseBookingDate(body.endDate);

      if (!startDate || !endDate) {
        return NextResponse.json(
          { message: "Please provide valid event dates." },
          { status: 400 }
        );
      }

      if (endDate.getTime() < startDate.getTime()) {
        return NextResponse.json(
          { message: "End date cannot be before the start date." },
          { status: 400 }
        );
      }

      if (existingBundle.vendorBundleId) {
        const availability = await checkBundleAvailability(db, {
          bundleId: existingBundle.vendorBundleId,
          startDate,
          endDate,
          quantity: nextQuantity,
        });

        if (!availability.available) {
          return NextResponse.json(
            {
              message:
                availability.reason ||
                "Selected quantity is unavailable for these dates.",
            },
            { status: 409 }
          );
        }
      }
    } else if (hasQuantity) {
      let maxPackages = 99;
      for (const item of existingBundle.items) {
        const stock = Math.max(1, item.listing.totalQuantity ?? 1);
        maxPackages = Math.min(
          maxPackages,
          Math.floor(stock / Math.max(1, item.quantity))
        );
      }
      if (nextQuantity > maxPackages) {
        return NextResponse.json(
          {
            message: `Only ${maxPackages} ${
              maxPackages === 1 ? "package" : "packages"
            } available.`,
          },
          { status: 409 }
        );
      }
    }

    const updateData: { quantity?: number; isSelected?: boolean } = {};
    if (hasQuantity) updateData.quantity = nextQuantity;
    if (hasSelection) updateData.isSelected = body.isSelected;

    if (Object.keys(updateData).length > 0) {
      await db.cartBundle.update({
        where: { id: existingBundle.id },
        data: updateData,
      });
    }

    const updatedCart = await buildCartSummary(cartAccess.cartId);

    return NextResponse.json({
      message: "Package updated successfully.",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Update cart bundle API error:", error);
    return NextResponse.json(
      { message: "Could not update cart package." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { cartBundleId } = await context.params;

    const cartAccess = await getCartId();
    if ("error" in cartAccess) {
      return NextResponse.json(
        { message: cartAccess.error },
        { status: cartAccess.status }
      );
    }

    if (!cartAccess.cartId) {
      return NextResponse.json({ message: "Cart not found." }, { status: 404 });
    }

    const existingBundle = await db.cartBundle.findFirst({
      where: {
        id: cartBundleId,
        cartId: cartAccess.cartId,
      },
    });

    if (!existingBundle) {
      return NextResponse.json(
        { message: "Cart package not found." },
        { status: 404 }
      );
    }

    await db.cartBundle.delete({
      where: { id: existingBundle.id },
    });

    const updatedCart = await buildCartSummary(cartAccess.cartId);

    return NextResponse.json({
      message: "Package removed from cart successfully.",
      data: updatedCart,
    });
  } catch (error) {
    console.error("Remove cart bundle API error:", error);
    return NextResponse.json(
      { message: "Could not remove cart package." },
      { status: 500 }
    );
  }
}
