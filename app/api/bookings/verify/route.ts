import { NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import { confirmCheckoutPayment } from "@/app/lib/payment";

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
      typeof body.providerReference === "string" ||
      typeof body.providerReference === "number"
        ? String(body.providerReference).trim()
        : "";

    if (!checkoutReference || !providerReference) {
      return NextResponse.json(
        {
          message:
            "Checkout and Flutterwave transaction references are required.",
        },
        { status: 400 }
      );
    }

    const checkout = await db.checkoutSession.findUnique({
      where: { checkoutReference },
    });

    if (!checkout) {
      return NextResponse.json(
        { message: "Checkout session not found." },
        { status: 404 }
      );
    }

    if (checkout.userId !== currentUser.id) {
      return NextResponse.json(
        { message: "You are not authorised to verify this payment." },
        { status: 403 }
      );
    }

    const result = await confirmCheckoutPayment(
      checkoutReference,
      providerReference
    );

    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        message: result.alreadyPaid
          ? "Payment was already confirmed."
          : "Payment verified and booking confirmed.",
        data: {
          paymentReference: providerReference,
          bookings: result.bookings,
        },
      },
      { status: result.alreadyPaid ? 200 : 201 }
    );
  } catch (error) {
    console.error("Payment verification API error:", error);

    return NextResponse.json(
      { message: "Could not verify payment and confirm booking." },
      { status: 500 }
    );
  }
}
