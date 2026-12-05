import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { confirmCheckoutPayment } from "@/app/lib/payment";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const secretHash = process.env.FLUTTERWAVE_SECRET_HASH?.trim();
    if (!secretHash) {
      return NextResponse.json(
        { message: "Webhook secret is not configured." },
        { status: 500 }
      );
    }

    const received = request.headers.get("verif-hash");
    if (!received) {
      return NextResponse.json(
        { message: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const receivedBuf = Buffer.from(received, "utf8");
    const expectedBuf = Buffer.from(secretHash, "utf8");
    if (
      receivedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(receivedBuf, expectedBuf)
    ) {
      return NextResponse.json(
        { message: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { message: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    const data =
      body?.data && typeof body.data === "object"
        ? (body.data as Record<string, unknown>)
        : body;

    const rawRef = data?.tx_ref ?? data?.txRef;
    const checkoutReference =
      typeof rawRef === "string" ? rawRef.trim() : "";
    const transactionId = data?.id;

    if (
      !checkoutReference ||
      (typeof transactionId !== "string" && typeof transactionId !== "number")
    ) {
      return NextResponse.json(
        { message: "Webhook transaction reference or ID is missing." },
        { status: 400 }
      );
    }

    const checkout = await db.checkoutSession.findUnique({
      where: { checkoutReference },
    });

    if (!checkout) {
      return NextResponse.json(
        { message: "Unknown checkout reference." },
        { status: 404 }
      );
    }

    if (
      checkout.status === "PAID" ||
      checkout.status === "PAID_BOOKING_REVIEW"
    ) {
      return NextResponse.json({
        received: true,
        alreadyProcessed: true,
        requiresManualReview: checkout.status === "PAID_BOOKING_REVIEW",
      });
    }

    const result = await confirmCheckoutPayment(
      checkoutReference,
      transactionId
    );

    if (!result.ok) {
      if ("paymentFailed" in result && result.paymentFailed) {
        return NextResponse.json({
          received: true,
          status: "PAYMENT_FAILED",
        });
      }

      // Non-2xx triggers Flutterwave retry for transient verification issues.
      return NextResponse.json(
        { message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Flutterwave webhook error:", error);
    return NextResponse.json(
      { message: "Could not process Flutterwave webhook." },
      { status: 500 }
    );
  }
}
