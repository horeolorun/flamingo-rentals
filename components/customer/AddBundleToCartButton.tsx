"use client";

import { useState } from "react";
import BundleDetailsModal, {
  type BundleComponentSummary,
} from "./BundleDetailsModal";

type AddBundleToCartButtonProps = {
  vendorBundleId: string;
  bundleTitle: string;
  packagePriceKobo: number;
  regularPriceKobo?: number;
  maxQuantity: number;
  includedItems: BundleComponentSummary[];
  canAddToCart: boolean;
};

export default function AddBundleToCartButton({
  vendorBundleId,
  bundleTitle,
  packagePriceKobo,
  regularPriceKobo,
  maxQuantity,
  includedItems,
  canAddToCart,
}: AddBundleToCartButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [message, setMessage] = useState("");

  const enabled = canAddToCart && maxQuantity > 0;

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => {
          if (!enabled) return;
          setMessage("");
          setIsModalOpen(true);
        }}
        disabled={!enabled}
        className="min-h-[44px] w-full rounded-xl bg-[#B60152] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C40032] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#B60152]/30 focus:ring-offset-2"
      >
        {enabled ? "Add package to cart" : "Currently unavailable"}
      </button>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 text-sm text-green-700"
        >
          {message}
        </p>
      )}

      <BundleDetailsModal
        isOpen={isModalOpen}
        mode="add"
        vendorBundleId={vendorBundleId}
        bundleTitle={bundleTitle}
        packagePriceKobo={packagePriceKobo}
        regularPriceKobo={regularPriceKobo}
        maxQuantity={maxQuantity}
        includedItems={includedItems}
        onClose={() => setIsModalOpen(false)}
        onCompleted={(msg) => setMessage(msg)}
      />
    </div>
  );
}
