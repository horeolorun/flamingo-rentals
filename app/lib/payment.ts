import { randomBytes } from "crypto";
import { db } from "@/app/lib/db";
import {
  checkListingAvailability,
  parseBookingDate,
  type CheckoutBundleSnapshot,
  type CheckoutItemSnapshot,
} from "@/app/lib/booking";

const API_BASE = (
  process.env.FLUTTERWAVE_BASE_URL || "https://api.flutterwave.com/v3"
).replace(/\/$/, "");

function getFlutterwaveSecretKey() {
  const value = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
  if (!value) {
    throw new Error("FLUTTERWAVE_SECRET_KEY is not configured.");
  }
  return value;
}

function getAppOrigin() {
  const origin =
    process.env.APP_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!origin) {
    throw new Error("APP_URL (or NEXT_PUBLIC_APP_URL) must be configured.");
  }
  return origin.replace(/\/$/, "");
}

export function newCheckoutReference() {
  return `FLM-${randomBytes(8).toString("hex").toUpperCase()}`;
}

async function flutterwaveRequest<T>(
  path: string,
  init: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getFlutterwaveSecretKey()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  const result = (await response.json().catch(() => null)) as
    | (T & { status?: string; message?: string })
    | null;

  if (!response.ok || result?.status !== "success") {
    throw new Error(
      result?.message || `Flutterwave request failed (${response.status}).`
    );
  }

  return result;
}

export async function initiateFlutterwavePayment(args: {
  reference: string;
  amountKobo: number;
  email: string;
  name: string;
  phone?: string | null;
  redirectUrl?: string;
}) {
  const redirectUrl =
    args.redirectUrl?.trim() || `${getAppOrigin()}/payment/callback`;

  const result = await flutterwaveRequest<{
    status: string;
    data?: { link?: string };
  }>("/payments", {
    method: "POST",
    body: JSON.stringify({
      tx_ref: args.reference,
      amount: (args.amountKobo / 100).toFixed(2),
      currency: "NGN",
      redirect_url: redirectUrl,
      payment_options:
        process.env.FLUTTERWAVE_PAYMENT_OPTIONS || "card,banktransfer",
      customer: {
        email: args.email,
        name: args.name,
        phonenumber: args.phone || undefined,
      },
      customizations: {
        title: "Flamingo Rentals",
        description: "Booking payment",
      },
    }),
  });

  if (!result.data?.link) {
    throw new Error("Flutterwave did not return a hosted payment link.");
  }

  return result.data.link;
}

export type FlutterwaveVerifiedPayment = {
  id: number | string;
  tx_ref: string;
  flw_ref?: string;
  amount: number;
  currency: string;
  status: string;
  payment_type?: string;
  customer?: { email?: string };
};

export async function verifyFlutterwaveTransaction(
  transactionId: string | number
): Promise<FlutterwaveVerifiedPayment> {
  const result = await flutterwaveRequest<{
    status: string;
    data: FlutterwaveVerifiedPayment;
  }>(`/transactions/${encodeURIComponent(String(transactionId))}/verify`, {
    method: "GET",
  });

  return result.data;
}

export async function confirmCheckoutPayment(
  checkoutReference: string,
  transactionId: string | number
) {
  const session = await db.checkoutSession.findUnique({
    where: { checkoutReference },
  });

  if (!session) {
    return {
      ok: false as const,
      status: 404,
      message: "Checkout session not found.",
    };
  }

  if (session.status === "PAID") {
    return {
      ok: true as const,
      alreadyPaid: true,
      bookings: await db.booking.findMany({
        where: { checkoutSessionId: session.id },
      }),
    };
  }

  if (session.status === "PAID_BOOKING_REVIEW") {
    return {
      ok: false as const,
      status: 409,
      message:
        "Payment was verified, but booking confirmation needs review. Contact support with your checkout reference.",
    };
  }

  let payment: FlutterwaveVerifiedPayment;
  try {
    payment = await verifyFlutterwaveTransaction(transactionId);
  } catch (error) {
    console.error("Flutterwave verify API error:", error);
    return {
      ok: false as const,
      status: 502,
      message:
        error instanceof Error
          ? error.message
          : "Could not verify transaction with Flutterwave.",
    };
  }

  const paidAmountKobo = Math.round(Number(payment.amount) * 100);
  const matchesReference = payment.tx_ref === checkoutReference;
  const matchesTransactionId = String(payment.id) === String(transactionId);

  if (
    matchesReference &&
    matchesTransactionId &&
    payment.status === "failed"
  ) {
    await db.checkoutSession
      .updateMany({
        where: { id: session.id, status: "PENDING_PAYMENT" },
        data: {
          status: "PAYMENT_FAILED",
          providerTransactionId: String(payment.id),
          providerReference: payment.flw_ref || null,
          paymentType: payment.payment_type || "flutterwave",
        },
      })
      .catch(() => {});

    return {
      ok: false as const,
      status: 402,
      paymentFailed: true,
      message: "Payment failed on Flutterwave.",
    };
  }

  if (
    payment.status !== "successful" ||
    !matchesReference ||
    !matchesTransactionId ||
    payment.currency !== session.currency ||
    paidAmountKobo !== session.totalKobo
  ) {
    return {
      ok: false as const,
      status: 402,
      message: "Flutterwave transaction does not match this checkout.",
    };
  }

  const items = (session.items ?? []) as unknown as CheckoutItemSnapshot[];
  const bundles = (session.bundles ?? []) as unknown as CheckoutBundleSnapshot[];

  try {
    const bookings = await db.$transaction(async (tx) => {
      // Atomically claim this checkout session so webhook and callback cannot double-book.
      const claimed = await tx.checkoutSession.updateMany({
        where: {
          id: session.id,
          status: { in: ["PENDING_PAYMENT", "EXPIRED", "PAYMENT_FAILED"] },
        },
        data: {
          status: "PAID",
          providerTransactionId: String(payment.id),
          providerReference: payment.flw_ref || null,
          paymentType: payment.payment_type || "flutterwave",
          paidAt: new Date(),
          verifiedAt: new Date(),
        },
      });

      if (claimed.count === 0) {
        const current = await tx.checkoutSession.findUnique({
          where: { id: session.id },
        });
        if (current?.status === "PAID") {
          return tx.booking.findMany({
            where: { checkoutSessionId: session.id },
          });
        }
        throw new Error("CHECKOUT_NOT_PENDING");
      }

      const demand: Array<{
        listingId: string;
        startDate: Date;
        endDate: Date;
        quantity: number;
      }> = [];

      for (const item of items) {
        const startDate = parseBookingDate(item.startDate);
        const endDate = parseBookingDate(item.endDate);
        if (!startDate || !endDate) {
          throw new Error("PAID_BOOKING_INVALID_DATES");
        }
        demand.push({
          listingId: item.listingId,
          startDate,
          endDate,
          quantity: item.quantity,
        });
      }

      for (const bundle of bundles) {
        const startDate = parseBookingDate(bundle.startDate);
        const endDate = parseBookingDate(bundle.endDate);
        if (!startDate || !endDate) {
          throw new Error("PAID_BOOKING_INVALID_DATES");
        }
        for (const item of bundle.items) {
          demand.push({
            listingId: item.listingId,
            startDate,
            endDate,
            quantity: item.totalQuantity,
          });
        }
      }

      for (const entry of demand) {
        const combinedQty = demand
          .filter(
            (other) =>
              other.listingId === entry.listingId &&
              other.startDate.getTime() <= entry.endDate.getTime() &&
              other.endDate.getTime() >= entry.startDate.getTime()
          )
          .reduce((sum, other) => sum + other.quantity, 0);

        const check = await checkListingAvailability(tx, {
          listingId: entry.listingId,
          startDate: entry.startDate,
          endDate: entry.endDate,
          quantity: combinedQty,
        });

        if (!check.available) {
          throw new Error(
            `PAID_AVAILABILITY_REVIEW:${check.reason || "Inventory unavailable after payment."}`
          );
        }
      }

      const created = [];

      for (const item of items) {
        const startDate = parseBookingDate(item.startDate)!;
        const endDate = parseBookingDate(item.endDate)!;
        created.push(
          await tx.booking.create({
            data: {
              customerId: session.userId,
              vendorProfileId: item.vendorProfileId,
              listingId: item.listingId,
              startDate,
              endDate,
              quantity: item.quantity,
              totalPriceKobo: item.lineTotalKobo,
              status: "PAID",
              checkoutSessionId: session.id,
            },
          })
        );
      }

      for (const bundle of bundles) {
        const startDate = parseBookingDate(bundle.startDate)!;
        const endDate = parseBookingDate(bundle.endDate)!;
        for (const item of bundle.items) {
          created.push(
            await tx.booking.create({
              data: {
                customerId: session.userId,
                vendorProfileId: item.vendorProfileId,
                listingId: item.listingId,
                startDate,
                endDate,
                quantity: item.totalQuantity,
                totalPriceKobo: item.allocatedTotalKobo,
                status: "PAID",
                checkoutSessionId: session.id,
              },
            })
          );
        }
      }

      const cartItemIds = items.map((i) => i.cartItemId);
      const cartBundleIds = bundles.map((b) => b.cartBundleId);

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

      return created;
    });

    return {
      ok: true as const,
      alreadyPaid: false,
      bookings,
    };
  } catch (error) {
    console.error("Failed to finalize verified Flutterwave payment:", error);

    // Record the verified payment for operational recovery so it isn't retried or lost.
    await db.checkoutSession
      .updateMany({
        where: {
          id: session.id,
          status: { in: ["PENDING_PAYMENT", "EXPIRED", "PAYMENT_FAILED"] },
        },
        data: {
          status: "PAID_BOOKING_REVIEW",
          providerTransactionId: String(payment.id),
          providerReference: payment.flw_ref || null,
          paymentType: payment.payment_type || "flutterwave",
          paidAt: new Date(),
          verifiedAt: new Date(),
        },
      })
      .catch(() => {});

    return {
      ok: false as const,
      status: 409,
      message:
        "Payment was verified, but booking confirmation needs review. Contact support with your checkout reference.",
    };
  }
}
