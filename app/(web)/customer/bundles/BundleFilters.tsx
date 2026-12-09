"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin } from "lucide-react";

import { marketplaceNigerianStates } from "@/app/data/nigerianStates";

type BundleFiltersProps = {
  selectedState: string;
};

export default function BundleFilters({ selectedState }: BundleFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleStateChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set("state", value);
    } else {
      params.set("state", "");
    }

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#737373]">
        <MapPin className="h-4 w-4 text-[#B60152]" aria-hidden="true" />
        Location
      </span>

      <select
        value={selectedState}
        onChange={(event) => handleStateChange(event.target.value)}
        aria-label="Filter packages by state"
        className="h-10 max-w-[190px] rounded-full border border-[#F0E3E9] bg-white px-3.5 text-xs font-semibold text-[#29232A] outline-none transition focus:border-[#B60152]"
      >
        <option value="">All states</option>
        {marketplaceNigerianStates.map((stateName) => (
          <option key={stateName} value={stateName}>
            {stateName}
          </option>
        ))}
      </select>
    </div>
  );
}
