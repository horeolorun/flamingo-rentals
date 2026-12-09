"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Package,
  X,
} from "lucide-react";
import { saveStoredBundleDates } from "@/app/lib/bundleDates";

export type BundleComponentSummary = {
  id?: string;
  listingId: string;
  title: string;
  quantity: number;
};

export type BundleDetailsModalProps = {
  isOpen: boolean;
  mode: "add" | "edit";
  vendorBundleId: string;
  bundleTitle: string;
  packagePriceKobo: number;
  regularPriceKobo?: number;
  maxQuantity: number;
  includedItems: BundleComponentSummary[];
  initialStartDate?: string | null;
  initialEndDate?: string | null;
  initialQuantity?: number;
  cartBundleId?: string;
  onClose: () => void;
  onCompleted: (message: string) => void;
};

type AvailabilityState = {
  key: string;
  available: boolean | null;
  remainingQuantity: number | null;
  reason: string | null;
};

function formatNaira(amountKobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amountKobo / 100);
}

function toInputDate(value?: string | null): string {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function BundleDetailsModalInner({
  mode,
  vendorBundleId,
  bundleTitle,
  packagePriceKobo,
  regularPriceKobo,
  maxQuantity,
  includedItems,
  initialStartDate,
  initialEndDate,
  initialQuantity = 1,
  cartBundleId,
  onClose,
  onCompleted,
}: Omit<BundleDetailsModalProps, "isOpen">) {
  const [startDate, setStartDate] = useState(() =>
    toInputDate(initialStartDate)
  );
  const [endDate, setEndDate] = useState(() => toInputDate(initialEndDate));
  const [quantity, setQuantity] = useState<number>(() =>
    Math.max(1, initialQuantity || 1)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<AvailabilityState | null>(
    null
  );

  const hasBothDates = Boolean(startDate && endDate);
  const hasInvalidOrder = hasBothDates && endDate < startDate;
  const activeQueryKey =
    hasBothDates && !hasInvalidOrder && vendorBundleId
      ? `${vendorBundleId}:${startDate}:${endDate}:${quantity}`
      : "";

  useEffect(() => {
    if (!activeQueryKey) return;

    let cancelled = false;
    const controller = new AbortController();

    const params = new URLSearchParams({
      bundleId: vendorBundleId,
      startDate,
      endDate,
      quantity: String(quantity),
    });

    fetch(`/api/availability/check?${params.toString()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const json = await response.json();
        if (cancelled) return;

        if (!response.ok) {
          setAvailability({
            key: activeQueryKey,
            available: false,
            remainingQuantity: 0,
            reason: json.message || "Could not verify package availability.",
          });
          return;
        }

        setAvailability({
          key: activeQueryKey,
          available: json.data.available,
          remainingQuantity: json.data.remainingQuantity,
          reason: json.data.reason,
        });
      })
      .catch((err) => {
        if (
          cancelled ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setAvailability({
          key: activeQueryKey,
          available: null,
          remainingQuantity: null,
          reason: "Unable to verify package availability right now.",
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeQueryKey, vendorBundleId, startDate, endDate, quantity]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const maxStock = Math.min(99, Math.max(1, maxQuantity || 1));
  const estimatedTotal = packagePriceKobo * quantity;
  const savingsPerUnit =
    regularPriceKobo && regularPriceKobo > packagePriceKobo
      ? regularPriceKobo - packagePriceKobo
      : 0;
  const isCheckingAvailability =
    Boolean(activeQueryKey) && availability?.key !== activeQueryKey;
  const currentAvailability =
    availability?.key === activeQueryKey ? availability : null;

  async function handleSaveWithDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!startDate || !endDate) {
      setError("Please select both a start date and an end date.");
      return;
    }

    if (endDate < startDate) {
      setError("End date cannot be before the start date.");
      return;
    }

    if (quantity < 1 || quantity > maxStock) {
      setError(`Quantity must be between 1 and ${maxStock}.`);
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "add") {
        const response = await fetch("/api/cart/bundles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vendorBundleId,
            quantity,
            startDate,
            endDate,
          }),
        });
        const result = await response.json();

        if (!response.ok) {
          setError(
            result.message || "Could not add this package to your cart."
          );
          return;
        }

        if (result.data?.id) {
          saveStoredBundleDates(result.data.id, { startDate, endDate });
        }

        window.dispatchEvent(new Event("flamingo:cart-updated"));
        onCompleted("Package added to your booking cart.");
        onClose();
      } else {
        if (!cartBundleId) {
          setError("Cart package identifier is missing.");
          return;
        }

        const response = await fetch(`/api/cart/bundles/${cartBundleId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            quantity,
            startDate,
            endDate,
          }),
        });
        const result = await response.json();

        if (!response.ok) {
          setError(result.message || "Could not update package details.");
          return;
        }

        saveStoredBundleDates(cartBundleId, { startDate, endDate });
        window.dispatchEvent(new Event("flamingo:cart-updated"));
        onCompleted("Package booking details updated.");
        onClose();
      }
    } catch (err) {
      console.error("Save bundle booking details error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAddWithoutDates() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/cart/bundles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorBundleId,
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(
          result.message || "Could not add this package to your cart."
        );
        return;
      }

      window.dispatchEvent(new Event("flamingo:cart-updated"));
      onCompleted(
        "Package added to cart. Remember to add event dates before checkout."
      );
      onClose();
    } catch (err) {
      console.error("Add package without dates error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#29232A]/50 px-3 py-4 backdrop-blur-xs sm:px-4 sm:py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bundle-booking-details-title"
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B60152]">
              <Package className="h-3.5 w-3.5 shrink-0" />
              {mode === "add"
                ? "Package Booking Details"
                : "Edit Package Details"}
            </p>
            <h2
              id="bundle-booking-details-title"
              className="mt-1 break-words text-xl font-bold text-[#29232A]"
            >
              {bundleTitle}
            </h2>
            <p className="mt-1 text-sm text-[#737373]">
              {formatNaira(packagePriceKobo)} per package
              {savingsPerUnit > 0
                ? ` • Save ${formatNaira(savingsPerUnit)}`
                : ""}{" "}
              • {maxStock} max {maxStock === 1 ? "package" : "packages"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close package booking details"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl p-2 text-gray-400 transition hover:bg-[#FFF6F9] hover:text-[#29232A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* INCLUDED ITEMS SUMMARY */}
        {includedItems.length > 0 && (
          <div className="mt-4 rounded-2xl border border-[#F0E3E9] bg-[#FFF9FB] p-3.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#8A526C]">
              Included in this package
            </p>
            <ul className="mt-2 space-y-1 text-xs text-[#29232A]">
              {includedItems.map((entry) => (
                <li
                  key={entry.listingId}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate">{entry.title}</span>
                  <span className="shrink-0 font-semibold text-[#B60152]">
                    × {entry.quantity * quantity}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSaveWithDetails} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bundle-start-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#29232A]"
              >
                <Calendar className="h-4 w-4 text-[#B60152]" />
                Event start date
              </label>
              <input
                id="bundle-start-date"
                type="date"
                min={todayIso}
                value={startDate}
                onChange={(e) => {
                  const next = e.target.value;
                  setStartDate(next);
                  if (!endDate || endDate < next) {
                    setEndDate(next);
                  }
                }}
                className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-3.5 py-2.5 text-base text-[#29232A] outline-none focus:border-[#B60152] sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="bundle-end-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#29232A]"
              >
                <Calendar className="h-4 w-4 text-[#B60152]" />
                Event end date
              </label>
              <input
                id="bundle-end-date"
                type="date"
                min={startDate || todayIso}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-3.5 py-2.5 text-base text-[#29232A] outline-none focus:border-[#B60152] sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bundle-quantity"
              className="block text-sm font-semibold text-[#29232A]"
            >
              Package quantity
            </label>
            <input
              id="bundle-quantity"
              type="number"
              min={1}
              max={maxStock}
              value={quantity}
              onChange={(e) => {
                const parsed = Number.parseInt(e.target.value, 10);
                setQuantity(
                  Number.isNaN(parsed)
                    ? 1
                    : Math.min(maxStock, Math.max(1, parsed))
                );
              }}
              className="mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-3.5 py-2.5 text-base text-[#29232A] outline-none focus:border-[#B60152] sm:text-sm"
            />
          </div>

          {/* LIVE AVAILABILITY FEEDBACK */}
          {hasInvalidOrder ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>End date cannot be before the start date.</span>
              </div>
            </div>
          ) : hasBothDates && vendorBundleId ? (
            <div
              className={`rounded-2xl border px-4 py-3 text-sm ${
                isCheckingAvailability
                  ? "border-[#F0E3E9] bg-[#FFF9FB] text-[#737373]"
                  : currentAvailability?.available
                    ? "border-green-200 bg-green-50 text-green-800"
                    : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {isCheckingAvailability ? (
                <span>Checking package availability...</span>
              ) : currentAvailability?.available ? (
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
                  <span>
                    All included items available (
                    {currentAvailability.remainingQuantity} of {maxStock}{" "}
                    {maxStock === 1 ? "package" : "packages"} free on these
                    dates)
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                  <span>
                    {currentAvailability?.reason ||
                      "Unavailable for the selected dates."}
                  </span>
                </div>
              )}
            </div>
          ) : null}

          {/* ESTIMATE */}
          <div className="flex items-center justify-between rounded-2xl bg-[#FFF6F9] px-4 py-3.5">
            <span className="text-sm font-medium text-[#737373]">
              Package total
            </span>
            <span className="text-lg font-bold text-[#B60152]">
              {formatNaira(estimatedTotal)}
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              disabled={
                isSubmitting ||
                isCheckingAvailability ||
                hasInvalidOrder ||
                (hasBothDates && currentAvailability?.available === false)
              }
              className="min-h-[44px] w-full rounded-xl bg-[#B60152] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C40032] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : mode === "add"
                  ? "Save details & add package"
                  : "Save booking details"}
            </button>

            {mode === "add" && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleAddWithoutDates}
                className="min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-5 py-2.5 text-sm font-semibold text-[#737373] transition hover:border-[#B60152]/30 hover:text-[#29232A] disabled:opacity-50"
              >
                Add package without dates for now
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BundleDetailsModal(props: BundleDetailsModalProps) {
  if (!props.isOpen) return null;

  return (
    <BundleDetailsModalInner
      key={`${props.mode}:${props.vendorBundleId}:${props.cartBundleId ?? "new"}`}
      mode={props.mode}
      vendorBundleId={props.vendorBundleId}
      bundleTitle={props.bundleTitle}
      packagePriceKobo={props.packagePriceKobo}
      regularPriceKobo={props.regularPriceKobo}
      maxQuantity={props.maxQuantity}
      includedItems={props.includedItems}
      initialStartDate={props.initialStartDate}
      initialEndDate={props.initialEndDate}
      initialQuantity={props.initialQuantity}
      cartBundleId={props.cartBundleId}
      onClose={props.onClose}
      onCompleted={props.onCompleted}
    />
  );
}
