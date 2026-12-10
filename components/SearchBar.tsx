"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/customer/vendors?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/customer/vendors");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl sm:mt-2">
      <div className="flex items-center gap-1 rounded-2xl border border-gray-200 bg-white p-1.5 shadow-lg shadow-primary/5 transition duration-300 focus-within:border-primary focus-within:shadow-xl focus-within:shadow-primary/10 sm:p-2">
        <div className="shrink-0 pl-2.5 text-gray-400 sm:pl-4" aria-hidden="true">
          🔍
        </div>

        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search venues and rental services"
          placeholder="Search venues, catering, sound, décor..."
          className="min-h-[44px] min-w-0 flex-1 bg-transparent px-2.5 py-2.5 text-base text-ink outline-none placeholder:text-gray-400 sm:px-4 sm:py-3"
        />

        <button
          type="submit"
          className="min-h-[44px] shrink-0 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition duration-300 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-5 sm:py-3"
        >
          Search
        </button>
      </div>
    </form>
  );
}
