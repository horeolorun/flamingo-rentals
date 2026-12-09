"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";
import { removeStoredBundleDates } from "@/app/lib/bundleDates";

type CallbackState =
  | "verifying"
  | "confirmed"
  | "pending"
  | "cancelled"
  | "review"
  | "error";

type PaymentCallbackClientProps = {
  statusParam: string | null;
  txRef: string | null;
  transactionId: string | null;
};

function clearPendingBundleDates() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem("flamingo_pending_bundle_ids");
    if (!raw) return;
    const ids = JSON.parse(raw) as unknown;
    if (Array.isArray(ids)) {
      for (const id of ids) {
        if (typeof id === "string") {
          removeStoredBundleDates(id);
        }
      }
    }
    window.sessionStorage.removeItem("flamingo_pending_bundle_ids");
  } catch {
    // Ignore storage errors
  }
}

export default function PaymentCallbackClient({
  statusParam,
  txRef,
  transactionId,
}: PaymentCallbackClientProps) {
  const router = useRouter();
  const [state, setState] = useState<CallbackState>("verifying");
  const [message, setMessage] = useState(
    "Verifying your payment with the server..."
  );

  const finalizeConfirmed = useCallback(() => {
    clearPendingBundleDates();
    window.dispatchEvent(new Event("flamingo:cart-updated"));
    setState("confirmed");
    setMessage("Payment verified. Redirecting to your bookings...");
    router.replace("/customer/bookings?confirmed=1");
  }, [router]);

  const checkSessionStatus = useCallback(
    async (reference: string) => {
      const response = await fetch(
        `/api/bookings/checkout/${encodeURIComponent(reference)}`,
        { method: "GET", cache: "no-store" }
      );

      if (response.status === 401) {
        const nextUrl = `${window.location.pathname}${window.location.search}`;
        router.replace(`/auth/login?next=${encodeURIComponent(nextUrl)}`);
        return "redirecting" as const;
      }

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setState("error");
        setMessage(
          result.message || "Could not look up this checkout session."
        );
        return "done" as const;
      }

      const status = result.data?.status as string | undefined;
      if (status === "PAID") {
        finalizeConfirmed();
        return "done" as const;
      }
      if (status === "PAID_BOOKING_REVIEW") {
        setState("review");
        setMessage(
          `Your payment was verified, but booking confirmation requires manual review. Please contact support with reference ${reference}.`
        );
        return "done" as const;
      }
      if (status === "PAYMENT_FAILED" || statusParam === "cancelled") {
        setState("cancelled");
        setMessage(
          "Your payment was not completed. No bookings were confirmed and your cart items are still saved."
        );
        return "done" as const;
      }

      setState("pending");
      setMessage(
        "Your payment is still awaiting confirmation from Flutterwave. If you completed a bank transfer, check again in a few moments."
      );
      return "pending" as const;
    },
    [finalizeConfirmed, router, statusParam]
  );

  const runVerification = useCallback(async () => {
    if (!txRef) {
      return {
        nextState: "error" as const,
        nextMessage: "Missing checkout reference in payment callback.",
      };
    }

    try {
      if (transactionId) {
        const response = await fetch("/api/bookings/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            checkoutReference: txRef,
            providerReference: transactionId,
          }),
        });

        if (response.status === 401) {
          const nextUrl = `${window.location.pathname}${window.location.search}`;
          router.replace(`/auth/login?next=${encodeURIComponent(nextUrl)}`);
          return null;
        }

        const result = await response.json().catch(() => ({}));

        if (response.ok) {
          return {
            nextState: "confirmed" as const,
            nextMessage: "Payment verified. Redirecting to your bookings...",
          };
        }

        if (response.status === 409) {
          return "checkStatus" as const;
        }

        if (statusParam === "cancelled") {
          return {
            nextState: "cancelled" as const,
            nextMessage:
              "Payment was cancelled before completion. Your cart items remain saved.",
          };
        }

        return {
          nextState: "error" as const,
          nextMessage: result.message || "Server payment verification failed.",
        };
      }

      return "checkStatus" as const;
    } catch (err) {
      console.error("Payment callback verification error:", err);
      return {
        nextState: "error" as const,
        nextMessage: "Could not reach the server to verify your payment.",
      };
    }
  }, [router, statusParam, transactionId, txRef]);

  const verifyPayment = useCallback(async () => {
    setState("verifying");
    setMessage("Verifying your payment with the server...");

    const outcome = await runVerification();
    if (!outcome) return;

    if (outcome === "checkStatus" && txRef) {
      await checkSessionStatus(txRef);
      return;
    }

    if (outcome !== "checkStatus") {
      if (outcome.nextState === "confirmed") {
        finalizeConfirmed();
        return;
      }
      setState(outcome.nextState);
      setMessage(outcome.nextMessage);
    }
  }, [checkSessionStatus, finalizeConfirmed, runVerification, txRef]);

  useEffect(() => {
    let active = true;

    void runVerification().then(async (outcome) => {
      if (!active || !outcome) return;
      if (outcome === "checkStatus" && txRef) {
        await checkSessionStatus(txRef);
        return;
      }
      if (outcome !== "checkStatus") {
        if (outcome.nextState === "confirmed") {
          finalizeConfirmed();
          return;
        }
        setState(outcome.nextState);
        setMessage(outcome.nextMessage);
      }
    });

    return () => {
      active = false;
    };
  }, [checkSessionStatus, finalizeConfirmed, runVerification, txRef]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FFF9FB] px-4 py-10 sm:py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#F0E3E9] bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF0F5]">
          {state === "verifying" && (
            <Loader2 className="h-8 w-8 animate-spin text-[#B60152]" />
          )}
          {state === "confirmed" && (
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          )}
          {state === "pending" && (
            <Clock className="h-8 w-8 text-amber-600" />
          )}
          {state === "review" && (
            <AlertTriangle className="h-8 w-8 text-amber-600" />
          )}
          {(state === "cancelled" || state === "error") && (
            <XCircle className="h-8 w-8 text-red-600" />
          )}
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#29232A]">
          {state === "verifying" && "Confirming your payment"}
          {state === "confirmed" && "Booking confirmed"}
          {state === "pending" && "Payment confirmation pending"}
          {state === "cancelled" && "Payment not completed"}
          {state === "review" && "Booking review required"}
          {state === "error" && "Payment verification failed"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#737373]">{message}</p>

        {txRef && (
          <p className="mt-3 break-all text-xs font-medium text-gray-500">
            Reference: <span className="font-mono text-[#29232A]">{txRef}</span>
          </p>
        )}

        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          {state === "pending" && txRef && (
            <button
              type="button"
              onClick={() => void verifyPayment()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#B60152] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C40032]"
            >
              Check status again
            </button>
          )}

          {state === "confirmed" ? (
            <Link
              href="/customer/bookings?confirmed=1"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#B60152] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C40032]"
            >
              View my bookings
            </Link>
          ) : (
            <>
              <Link
                href="/customer/cart"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#EAD5DF] bg-white px-5 py-2.5 text-sm font-semibold text-[#B60152] transition hover:bg-[#FCEBF2]"
              >
                Return to cart
              </Link>
              <Link
                href="/customer/bookings"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#F0E3E9] px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                My bookings
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
