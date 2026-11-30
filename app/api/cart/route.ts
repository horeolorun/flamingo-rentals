import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAppCookieOptions } from "@/app/lib/cookies";
import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import {
  buildCartSummary,
  GUEST_CART_COOKIE_NAME,
} from "@/app/lib/booking";

export const runtime = "nodejs";

const GUEST_CART_DURATION_SECONDS = 30 * 24 * 60 * 60;

export async function GET(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    const cookieStore = await cookies();

    let cartId: string;
    let newGuestId: string | null = null;

    if (currentUser) {
      if (currentUser.role !== "CUSTOMER") {
        return NextResponse.json(
          {
            message: "Only customer accounts can access a shopping cart.",
          },
          { status: 403 }
        );
      }

      const cart = await db.cart.upsert({
        where: { userId: currentUser.id },
        update: {},
        create: { userId: currentUser.id },
        select: { id: true },
      });
      cartId = cart.id;
    } else {
      let guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;

      if (!guestId) {
        guestId = randomBytes(32).toString("hex");
        newGuestId = guestId;
      }

      const cart = await db.cart.upsert({
        where: { guestId },
        update: {},
        create: { guestId },
        select: { id: true },
      });
      cartId = cart.id;
    }

    const summary = await buildCartSummary(cartId);

    const response = NextResponse.json({
      data: summary,
      meta: {
        currency: "NGN",
        guest: !currentUser,
      },
    });

    if (newGuestId) {
      const cookieOptions = await getAppCookieOptions(request);
      response.cookies.set(GUEST_CART_COOKIE_NAME, newGuestId, {
        ...cookieOptions,
        maxAge: GUEST_CART_DURATION_SECONDS,
      });
    }

    return response;
  } catch (error) {
    console.error("Cart retrieval API error:", error);

    return NextResponse.json(
      { message: "Could not retrieve cart." },
      { status: 500 }
    );
  }
}
