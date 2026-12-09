
"use client";

import { useEffect, useState, FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type VendorDiscoveryFiltersProps = {
  segments: readonly string[];
  selectedSegment: string;
  search: string;
  selectedState: string;
  selectedCity: string;
  states: readonly string[];
  cities: string[];
};

export default function VendorDiscoveryFilters({
  segments,
  selectedSegment,
  search,
  selectedState,
  selectedCity,
  states,
  cities,
}: VendorDiscoveryFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchOpen, setSearchOpen] = useState(Boolean(search));
  const [searchValue, setSearchValue] = useState(search);
  const [showAllServices, setShowAllServices] = useState(false);

  useEffect(() => {
    setSearchValue(search);
    setSearchOpen(Boolean(search));
  }, [search]);

  function updateFilters(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key);
      } else if (value === "") {
        if (key === "state") {
          params.set(key, "");
        } else {
          params.delete(key);
        }
      } else {
        params.set(key, value);
      }
    });

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateFilters({ q: searchValue.trim() || null });
  }

  function handleServiceClick(segment: string) {
    updateFilters({
      segment: selectedSegment === segment ? null : segment,
    });
  }

  function handleStateChange(value: string) {
    updateFilters({
      state: value,
      city: null,
    });
  }

  function handleCityChange(value: string) {
    updateFilters({ city: value || null });
  }

  const visibleSegments = showAllServices
    ? segments
    : segments.slice(0, 5);

  return (
    <section className="rounded-2xl border border-[#F0E3E9] bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* SEARCH AND SERVICE FILTERS */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <form
            onSubmit={handleSearchSubmit}
            className={`flex items-center ${searchOpen ? "w-full sm:w-auto" : ""}`}
          >
            {searchOpen ? (
              <div className="flex min-h-[44px] w-full items-center gap-2 rounded-full border border-[#EAD5DF] bg-[#FFF9FB] px-3 sm:h-10 sm:min-h-0 sm:w-auto">
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchValue("");
                    updateFilters({ q: null });
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center text-[#737373] transition hover:text-[#B60152] sm:h-auto sm:w-auto"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </button>

                <input
                  autoFocus
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search vendors"
                  className="min-w-0 flex-1 bg-transparent text-base text-[#29232A] outline-none placeholder:text-[#A49AA0] sm:w-44 sm:flex-none sm:text-sm"
                />

                <button
                  type="submit"
                  aria-label="Submit search"
                  className="flex h-9 w-9 shrink-0 items-center justify-center text-[#B60152] transition hover:text-[#C40032] sm:h-auto sm:w-auto"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open vendor search"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F0E3E9] bg-[#FFF9FB] text-[#B60152] transition hover:border-[#B60152] hover:bg-[#FCEBF2] sm:h-10 sm:w-10"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </button>
            )}
          </form>

          <span className="hidden h-7 w-px bg-[#F0E3E9] sm:block" />

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {visibleSegments.map((segment) => {
              const active = selectedSegment === segment;

              return (
                <button
                  key={segment}
                  type="button"
                  onClick={() => handleServiceClick(segment)}
                  className={`min-h-[44px] rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:min-h-0 sm:px-3 ${
                    active
                      ? "border-[#B60152] bg-[#B60152] text-white"
                      : "border-[#F0E3E9] bg-white text-[#655B62] hover:border-[#B60152]/50 hover:bg-[#FFF6F9] hover:text-[#B60152]"
                  }`}
                >
                  {segment}
                </button>
              );
            })}

            {segments.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllServices((current) => !current)}
                className="min-h-[44px] whitespace-nowrap px-2 py-2 text-xs font-bold text-[#B60152] transition hover:text-[#C40032] sm:min-h-0"
              >
                {showAllServices ? "Show less" : "More services"}
              </button>
            )}
          </div>
        </div>

        {/* LOCATION FILTERS */}
        <div className="flex w-full shrink-0 flex-col gap-2 border-t border-[#F0E3E9] pt-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#737373]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 shrink-0 text-[#B60152]"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Location
          </span>

          <select
            value={selectedState}
            onChange={(event) => handleStateChange(event.target.value)}
            aria-label="Filter by state"
            className="min-h-[44px] w-full rounded-full border border-[#F0E3E9] bg-[#FFF9FB] px-3.5 text-base font-semibold text-[#29232A] outline-none focus:border-[#B60152] sm:h-10 sm:min-h-0 sm:w-auto sm:max-w-[150px] sm:px-3 sm:text-xs"
          >
            <option value="">All states</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>

          {selectedState && (
            <select
              value={selectedCity}
              onChange={(event) => handleCityChange(event.target.value)}
              aria-label="Filter by city"
              className="min-h-[44px] w-full rounded-full border border-[#F0E3E9] bg-[#FFF9FB] px-3.5 text-base font-semibold text-[#29232A] outline-none focus:border-[#B60152] sm:h-10 sm:min-h-0 sm:w-auto sm:max-w-[145px] sm:px-3 sm:text-xs"
            >
              <option value="">All cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </section>
  );
}
