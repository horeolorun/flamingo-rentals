
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AddListingForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priceNaira, setPriceNaira] = useState("");
  const [pricingUnit, setPricingUnit] = useState("");
  const [totalQuantity, setTotalQuantity] = useState("1");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const price = Number(priceNaira);
    const parsedQuantity = Number.parseInt(totalQuantity, 10);

    if (!title.trim()) {
      setError("Please enter a listing name.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      setError("Total available units must be at least 1.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/vendor/listings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          priceKobo: Math.round(price * 100),
          pricingUnit: pricingUnit.trim(),
          totalQuantity: parsedQuantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not create listing.");
        return;
      }

      router.push("/vendor/listings");
      router.refresh();
    } catch (error) {
      console.error("Create listing error:", error);

      setError(
        "Something went wrong while creating the listing."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClasses =
    "mt-2 min-h-[44px] w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/10";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="title"
          className="block text-sm font-semibold text-gray-700"
        >
          Listing name
        </label>

        <input
          id="title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Chiavari Chair"
          className={inputClasses}
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-semibold text-gray-700"
        >
          Description
        </label>

        <textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe what you are offering..."
          rows={5}
          className={`${inputClasses} resize-none`}
        />
      </div>

      <div>
        <label
          htmlFor="category"
          className="block text-sm font-semibold text-gray-700"
        >
          Category
        </label>

        <select
          id="category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={inputClasses}
        >
          <option value="">Select a category</option>
          <option value="Rentals">Rentals</option>
          <option value="Catering">Catering</option>
          <option value="Decor">Decor</option>
          <option value="Sound">Sound & DJ</option>
          <option value="Photography">Photography</option>
          <option value="Venues">Venues</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label
            htmlFor="price"
            className="block text-sm font-semibold text-gray-700"
          >
            Price (₦)
          </label>

          <input
            id="price"
            type="number"
            min="0"
            step="0.01"
            value={priceNaira}
            onChange={(event) => setPriceNaira(event.target.value)}
            placeholder="2500"
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor="pricingUnit"
            className="block text-sm font-semibold text-gray-700"
          >
            Pricing unit
          </label>

          <input
            id="pricingUnit"
            type="text"
            value={pricingUnit}
            onChange={(event) => setPricingUnit(event.target.value)}
            placeholder="e.g. per chair"
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="totalQuantity"
          className="block text-sm font-semibold text-gray-700"
        >
          Total available units
        </label>

        <input
          id="totalQuantity"
          type="number"
          min="1"
          max="9999"
          step="1"
          value={totalQuantity}
          onChange={(event) => setTotalQuantity(event.target.value)}
          placeholder="1"
          className={inputClasses}
        />

        <p className="mt-1.5 text-xs text-gray-500">
          Use 1 for single services/packages or your stock count for physical
          rental items.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        <button
          type="button"
          onClick={() => router.push("/vendor/listings")}
          className="min-h-[44px] w-full rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-700 transition hover:border-pink-light hover:bg-pink-soft sm:w-auto"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] w-full rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isSubmitting ? "Saving..." : "Save as Draft"}
        </button>
      </div>
    </form>
  );
}
