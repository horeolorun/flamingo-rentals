import Image from "next/image";
import Link from "next/link";
import { MapPin, Package, Sparkles, Tag } from "lucide-react";

import AddBundleToCartButton from "@/components/customer/AddBundleToCartButton";
import BundleFilters from "./BundleFilters";
import {
  getStateFilterVariants,
  normalizeNigerianState,
} from "@/app/data/nigerianStates";
import { db, ensureSampleVendors } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";

export const dynamic = "force-dynamic";

function formatNaira(priceKobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(priceKobo / 100);
}

type BundlesPageProps = {
  searchParams: Promise<{
    category?: string;
    state?: string;
  }>;
};

export default async function CustomerBundlesPage({
  searchParams,
}: BundlesPageProps) {
  await ensureSampleVendors();
  const [params, currentUser] = await Promise.all([
    searchParams,
    getCurrentUser(),
  ]);
  const selectedCategory = String(params.category ?? "").trim();

  const hasStateParam = Object.prototype.hasOwnProperty.call(params, "state");
  const savedState =
    currentUser?.role === "CUSTOMER"
      ? normalizeNigerianState(currentUser.state)
      : "";
  const rawSelectedState = hasStateParam
    ? String(params.state ?? "").trim()
    : savedState;
  const selectedState = normalizeNigerianState(rawSelectedState);
  const stateVariants = getStateFilterVariants(selectedState);

  function buildBundlesHref(nextCategory?: string, nextState?: string) {
    const query = new URLSearchParams();
    if (nextCategory) {
      query.set("category", nextCategory);
    }
    if (nextState !== undefined) {
      query.set("state", nextState);
    } else if (hasStateParam || selectedState) {
      query.set("state", selectedState);
    }
    const qs = query.toString();
    return qs ? `/customer/bundles?${qs}` : "/customer/bundles";
  }

  const bundles = await db.vendorBundle.findMany({
    where: {
      status: "ACTIVE",
      vendorProfile: {
        kycStatus: "VERIFIED",
        user: {
          status: "ACTIVE",
        },
        ...(stateVariants.length > 0
          ? {
              OR: stateVariants.map((variant) => ({
                state: {
                  equals: variant,
                  mode: "insensitive" as const,
                },
              })),
            }
          : {}),
      },
      items: {
        some: {},
        every: {
          listing: {
            status: "ACTIVE",
            isAvailable: true,
          },
        },
      },
    },
    include: {
      vendorProfile: {
        select: {
          id: true,
          businessName: true,
          logoUrl: true,
          city: true,
          state: true,
          segments: true,
          kycStatus: true,
          user: {
            select: {
              status: true,
            },
          },
        },
      },
      items: {
        include: {
          listing: {
            select: {
              id: true,
              title: true,
              slug: true,
              category: true,
              priceKobo: true,
              totalQuantity: true,
              pricingUnit: true,
              status: true,
              isAvailable: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const categories = Array.from(
    new Set(
      bundles.flatMap((bundle) =>
        bundle.items.map((item) => item.listing.category)
      )
    )
  ).sort();

  const visibleBundles = selectedCategory
    ? bundles.filter((bundle) =>
        bundle.items.some(
          (item) => item.listing.category === selectedCategory
        )
      )
    : bundles;

  return (
    <main className="min-h-screen bg-[#FFF9FB]">
      {/* HERO HEADER */}
      <section className="border-b border-[#F0E3E9] bg-gradient-to-br from-[#FCEBF2] via-white to-[#FFF6F9]">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#B60152]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            Curated event packages
          </p>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-3xl font-bold tracking-tight text-[#29232A] sm:text-4xl">
                Value bundles for every celebration.
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#737373] sm:text-base">
                Book ready-made service packages from verified Flamingo
                vendors and save compared to booking each listing separately.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:gap-3 sm:self-auto">
              <p className="text-sm font-medium text-[#737373]">
                Showing packages in{" "}
                <span className="font-bold text-[#B60152]">
                  {selectedState || "All locations"}
                </span>
              </p>

              {selectedState && (
                <Link
                  href={buildBundlesHref(selectedCategory || undefined, "")}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#EAD5DF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#B60152] transition hover:bg-[#FCEBF2] sm:min-h-0 sm:px-3 sm:py-1"
                >
                  View all locations
                </Link>
              )}

              <Link
                href="/customer/vendors"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#EAD5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#B60152] transition hover:bg-[#FCEBF2]"
              >
                Browse individual vendors →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FILTER BAR & PACKAGES GRID */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#F0E3E9] bg-white p-3.5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={buildBundlesHref(undefined)}
              className={`inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-xs font-semibold transition sm:min-h-0 ${
                !selectedCategory
                  ? "bg-[#B60152] text-white shadow-sm"
                  : "border border-[#F0E3E9] bg-white text-[#737373] hover:border-[#B60152]/30 hover:text-[#29232A]"
              }`}
            >
              All packages ({bundles.length})
            </Link>

            {categories.map((category) => (
              <Link
                key={category}
                href={buildBundlesHref(category)}
                className={`inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-xs font-semibold transition sm:min-h-0 ${
                  selectedCategory === category
                    ? "bg-[#B60152] text-white shadow-sm"
                    : "border border-[#F0E3E9] bg-white text-[#737373] hover:border-[#B60152]/30 hover:text-[#29232A]"
                }`}
              >
                {category}
              </Link>
            ))}
          </div>

          <BundleFilters selectedState={selectedState} />
        </div>

        {visibleBundles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleBundles.map((bundle) => {
              const regularPriceKobo = bundle.items.reduce(
                (sum, item) => sum + item.listing.priceKobo * item.quantity,
                0
              );
              const savingsKobo = Math.max(
                0,
                regularPriceKobo - bundle.priceKobo
              );
              const savingsPercent =
                regularPriceKobo > 0
                  ? Math.round((savingsKobo / regularPriceKobo) * 100)
                  : 0;

              let maxQuantity = 99;
              for (const item of bundle.items) {
                const stock = Math.max(1, item.listing.totalQuantity ?? 1);
                maxQuantity = Math.min(
                  maxQuantity,
                  Math.floor(stock / Math.max(1, item.quantity))
                );
              }

              const canAddToCart =
                bundle.status === "ACTIVE" &&
                bundle.vendorProfile.kycStatus === "VERIFIED" &&
                bundle.vendorProfile.user.status === "ACTIVE" &&
                bundle.items.length > 0 &&
                maxQuantity > 0;

              const vendorName =
                bundle.vendorProfile.businessName?.trim() || "Flamingo Vendor";
              const vendorLocation = [
                bundle.vendorProfile.city,
                bundle.vendorProfile.state,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <article
                  key={bundle.id}
                  className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-sm transition hover:border-[#F8DCE8] hover:shadow-md sm:p-6"
                >
                  <div className="min-w-0">
                    {/* VENDOR ROW */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <Link
                        href={`/customer/vendors/${bundle.vendorProfile.id}`}
                        className="group flex min-w-0 items-center gap-3"
                      >
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#F0E3E9] bg-[#FFF0F5]">
                          <Image
                            src={
                              bundle.vendorProfile.logoUrl ||
                              "/home/hero-venue.jpg"
                            }
                            alt={vendorName}
                            fill
                            sizes="44px"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#29232A] transition group-hover:text-[#B60152]">
                            {vendorName}
                          </p>
                          <p className="flex items-center gap-1 truncate text-xs text-[#737373]">
                            <MapPin className="h-3 w-3 shrink-0 text-[#B60152]" />
                            {vendorLocation || "Nigeria"}
                          </p>
                        </div>
                      </Link>

                      {savingsKobo > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                          <Tag className="h-3 w-3" />
                          Save {savingsPercent}%
                        </span>
                      )}
                    </div>

                    {/* TITLE & DESCRIPTION */}
                    <h2 className="mt-5 text-xl font-bold text-[#29232A]">
                      {bundle.title}
                    </h2>

                    {bundle.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#737373]">
                        {bundle.description}
                      </p>
                    )}

                    {/* INCLUDED SERVICES */}
                    <div className="mt-4 rounded-2xl border border-[#F5EAF0] bg-[#FFF9FB] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#8A526C]">
                        <Package className="h-3.5 w-3.5 text-[#B60152]" />
                        Includes {bundle.items.length}{" "}
                        {bundle.items.length === 1 ? "service" : "services"}
                      </p>

                      <ul className="mt-2.5 space-y-1.5 text-xs text-[#29232A]">
                        {bundle.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-start justify-between gap-2"
                          >
                            <span className="leading-5">
                              {item.listing.title}
                            </span>
                            <span className="shrink-0 font-semibold text-[#B60152]">
                              × {item.quantity}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* PRICING & CTA */}
                  <div className="mt-6 border-t border-[#F0E3E9] pt-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="text-2xl font-bold text-[#29232A]">
                          {formatNaira(bundle.priceKobo)}
                        </p>
                        {savingsKobo > 0 && (
                          <p className="mt-0.5 text-xs text-[#737373]">
                            <span className="line-through">
                              {formatNaira(regularPriceKobo)}
                            </span>{" "}
                            <span className="font-semibold text-green-700">
                              • You save {formatNaira(savingsKobo)}
                            </span>
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/customer/vendors/${bundle.vendorProfile.id}`}
                        className="text-xs font-semibold text-[#B60152] hover:underline"
                      >
                        View vendor →
                      </Link>
                    </div>

                    <AddBundleToCartButton
                      vendorBundleId={bundle.id}
                      bundleTitle={bundle.title}
                      packagePriceKobo={bundle.priceKobo}
                      regularPriceKobo={regularPriceKobo}
                      maxQuantity={maxQuantity}
                      includedItems={bundle.items.map((item) => ({
                        id: item.id,
                        listingId: item.listing.id,
                        title: item.listing.title,
                        quantity: item.quantity,
                      }))}
                      canAddToCart={canAddToCart}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#F0E3E9] bg-white px-8 py-14 text-center">
            <h2 className="text-xl font-bold text-[#29232A]">
              No packages available for your current filters
            </h2>
            <p className="mt-2 text-sm text-[#737373]">
              Try changing your location or category filter, or view all marketplace packages.
            </p>
            <Link
              href="/customer/bundles?state="
              className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#B60152] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C40032]"
            >
              Show all packages &amp; locations
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
