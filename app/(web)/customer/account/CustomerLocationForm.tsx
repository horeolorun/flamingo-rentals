"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

import { marketplaceNigerianStates } from "@/app/data/nigerianStates";

type CustomerLocationFormProps = {
  initialState: string;
  initialCity: string;
};

const inputClass =
  "mt-2 min-h-[44px] w-full rounded-xl border border-[#F0E3E9] bg-white px-4 py-3 text-base text-[#29232A] outline-none transition placeholder:text-gray-400 focus:border-[#B60152] focus:ring-4 focus:ring-[#B60152]/5";

export default function CustomerLocationForm({
  initialState,
  initialCity,
}: CustomerLocationFormProps) {
  const router = useRouter();

  const [state, setState] = useState(initialState);
  const [city, setCity] = useState(initialCity);
  const [savedState, setSavedState] = useState(initialState);
  const [savedCity, setSavedCity] = useState(initialCity);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!state) {
      setError("Please select your state.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          state,
          city: city.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update your location.");
        return;
      }

      const nextState = data.data?.state ?? state;
      const nextCity = data.data?.city ?? "";

      setState(nextState);
      setCity(nextCity);
      setSavedState(nextState);
      setSavedCity(nextCity);
      setSuccess(
        data.message || "Your location has been updated successfully."
      );

      router.refresh();
    } catch (err) {
      console.error("Customer location save error:", err);
      setError("Could not update your location.");
    } finally {
      setIsSaving(false);
    }
  }

  const savedLabel = savedCity
    ? `${savedCity}, ${savedState}`
    : savedState || "Not set";

  return (
    <section className="mt-8 rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-col gap-3 border-b border-[#F0E3E9] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#B60152]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Current Location
          </div>

          <h2 className="mt-2 text-2xl font-bold text-[#29232A]">
            Manage your location
          </h2>

          <p className="mt-1 text-sm text-[#737373]">
            Update your state and city anytime you move or travel. Vendor and
            package discovery will default to your saved location.
          </p>
        </div>

        <div className="rounded-2xl border border-[#F0E3E9] bg-[#FFF9FB] px-4 py-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#737373]">
            Saved location
          </p>
          <p className="mt-1 font-bold text-[#29232A]">{savedLabel}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="customer-state"
              className="block text-sm font-semibold text-[#29232A]"
            >
              Location / State
            </label>

            <select
              id="customer-state"
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                setSuccess("");
                setError("");
              }}
              className={inputClass}
            >
              <option value="">Select your state</option>
              {marketplaceNigerianStates.map((stateName) => (
                <option key={stateName} value={stateName}>
                  {stateName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="customer-city"
              className="block text-sm font-semibold text-[#29232A]"
            >
              City / Town
              <span className="ml-1 font-normal text-[#737373]">
                (Optional)
              </span>
            </label>

            <input
              id="customer-city"
              type="text"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                setSuccess("");
                setError("");
              }}
              placeholder="e.g. Ikeja"
              maxLength={80}
              className={inputClass}
            />
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-5 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            ✓ {success}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {savedState && (
              <>
                <Link
                  href="/customer/vendors"
                  className="font-semibold text-[#B60152] transition hover:underline"
                >
                  Browse vendors in {savedState} →
                </Link>
                <span className="text-[#E0CBD5]">•</span>
                <Link
                  href="/customer/bundles"
                  className="font-semibold text-[#B60152] transition hover:underline"
                >
                  Browse packages in {savedState} →
                </Link>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="min-h-[44px] w-full rounded-xl bg-[#B60152] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#970143] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? "Saving location..." : "Save location"}
          </button>
        </div>
      </form>
    </section>
  );
}
