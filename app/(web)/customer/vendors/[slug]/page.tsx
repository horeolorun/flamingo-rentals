
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Package, Tag } from "lucide-react";
import AddToCartButton from "@/components/customer/AddToCartButton";
import AddBundleToCartButton from "@/components/customer/AddBundleToCartButton";

import { db, ensureSampleVendors } from "@/app/lib/db";

export const dynamic = "force-dynamic";

type VendorPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function formatNaira(priceKobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(priceKobo / 100);
}

export default async function VendorPage({
  params,
}: VendorPageProps) {
  await ensureSampleVendors();
  const { slug } = await params;

  // Retrieve the vendor, account information, active listings, and active bundles.
  const vendor = await db.vendorProfile.findUnique({
    where: {
      id: slug,
    },
    include: {
      user: true,
      listings: {
        where: {
          status: "ACTIVE",
          isAvailable: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      vendorBundles: {
        where: {
          status: "ACTIVE",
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
          items: {
            include: {
              listing: {
                select: {
                  id: true,
                  title: true,
                  priceKobo: true,
                  totalQuantity: true,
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
      },
    },
  });

  // Ensure that the vendor exists and has an active vendor account.
  if (
    !vendor ||
    vendor.user.role !== "VENDOR" ||
    vendor.user.status !== "ACTIVE"
  ) {
    notFound();
  }

  const businessName =
    vendor.businessName?.trim() ||
    `${vendor.user.fullName}'s Business`;

  const activeBundles = vendor.vendorBundles ?? [];

  return (
    <main className="min-h-screen bg-[#FFF9FB]">
      {/* VENDOR HERO */}
      <section className="border-b border-[#F0E3E9] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-9 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="relative h-56 overflow-hidden rounded-3xl sm:h-[320px]">
            <Image
              src={vendor.logoUrl || "/home/hero-venue.jpg"}
              alt={businessName}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 40vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>

          <div className="min-w-0">
            <Link
              href="/customer/vendors"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#B60152] transition hover:text-[#C40032] sm:min-h-0"
            >
              ← Back to vendors
            </Link>

            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
              {vendor.segments.map((segment) => (
                <span
                  key={segment}
                  className="rounded-full bg-[#FCEBF2] px-3 py-1.5 text-xs font-semibold text-[#B60152]"
                >
                  {segment}
                </span>
              ))}

              {vendor.kycStatus === "VERIFIED" && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                  ✓ Verified
                </span>
              )}
            </div>

            <h1 className="mt-4 break-words text-3xl font-bold tracking-tight text-[#29232A] sm:mt-5 sm:text-4xl md:text-5xl">
              {businessName}
            </h1>

            <p className="mt-4 max-w-2xl leading-7 text-[#737373]">
              Explore available products, services, and value packages from
              this Flamingo vendor.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl bg-[#FFF6F9] px-4 py-3 text-sm font-semibold text-[#B60152]">
                {vendor.listings.length === 1
                  ? "1 available listing"
                  : `${vendor.listings.length} available listings`}
              </div>

              {activeBundles.length > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                  <Package className="h-4 w-4" />
                  {activeBundles.length === 1
                    ? "1 package bundle"
                    : `${activeBundles.length} package bundles`}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PACKAGES & BUNDLES */}
      {activeBundles.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-4 sm:px-6 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
                Save more together
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#29232A]">
                Packages & Bundles
              </h2>
            </div>

            <Link
              href="/customer/bundles"
              className="text-sm font-semibold text-[#B60152] transition hover:text-[#C40032]"
            >
              View all marketplace packages →
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeBundles.map((bundle) => {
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

              const canAddBundle =
                bundle.status === "ACTIVE" &&
                vendor.kycStatus === "VERIFIED" &&
                vendor.user.status === "ACTIVE" &&
                maxQuantity > 0;

              return (
                <article
                  key={bundle.id}
                  className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#EAC6D5] bg-white p-5 shadow-sm transition hover:border-[#B60152]/40 hover:shadow-md sm:p-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FCEBF2] px-3 py-1 text-xs font-semibold text-[#B60152]">
                        <Package className="h-3.5 w-3.5" />
                        Bundle Package
                      </span>

                      {savingsKobo > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                          <Tag className="h-3 w-3" />
                          Save {savingsPercent}%
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-[#29232A]">
                      {bundle.title}
                    </h3>

                    {bundle.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#737373]">
                        {bundle.description}
                      </p>
                    )}

                    <div className="mt-4 rounded-2xl border border-[#F5EAF0] bg-[#FFF9FB] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#8A526C]">
                        Included items
                      </p>
                      <ul className="mt-2 space-y-1 text-xs text-[#29232A]">
                        {bundle.items.map((entry) => (
                          <li
                            key={entry.id}
                            className="flex items-start justify-between gap-2"
                          >
                            <span>{entry.listing.title}</span>
                            <span className="shrink-0 font-semibold text-[#B60152]">
                              × {entry.quantity}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#F0E3E9] pt-5">
                    <p className="text-2xl font-bold text-[#29232A]">
                      {formatNaira(bundle.priceKobo)}
                    </p>
                    {savingsKobo > 0 && (
                      <p className="mt-0.5 text-xs text-[#737373]">
                        <span className="line-through">
                          {formatNaira(regularPriceKobo)}
                        </span>{" "}
                        <span className="font-semibold text-green-700">
                          • Save {formatNaira(savingsKobo)}
                        </span>
                      </p>
                    )}

                    <AddBundleToCartButton
                      vendorBundleId={bundle.id}
                      bundleTitle={bundle.title}
                      packagePriceKobo={bundle.priceKobo}
                      regularPriceKobo={regularPriceKobo}
                      maxQuantity={maxQuantity}
                      includedItems={bundle.items.map((entry) => ({
                        id: entry.id,
                        listingId: entry.listing.id,
                        title: entry.listing.title,
                        quantity: entry.quantity,
                      }))}
                      canAddToCart={canAddBundle}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* LISTINGS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
            Services & products
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#29232A] sm:text-3xl">
            Available listings
          </h2>
        </div>

        {vendor.listings.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:mt-10 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vendor.listings.map((listing) => {
              const canAddToCart =
                listing.status === "ACTIVE" &&
                listing.isAvailable &&
                vendor.kycStatus === "VERIFIED" &&
                vendor.user.status === "ACTIVE";

              return (
                <article
                  key={listing.id}
                  className="min-w-0 rounded-3xl border border-[#F0E3E9] bg-white p-5 shadow-sm transition hover:border-[#F8DCE8] hover:shadow-md sm:p-6"
                >
                  <span className="rounded-full bg-[#FCEBF2] px-3 py-1.5 text-xs font-semibold text-[#B60152]">
                    {listing.category}
                  </span>

                  <h3 className="mt-5 text-xl font-bold text-[#29232A]">
                    {listing.title}
                  </h3>

                  {listing.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#737373]">
                      {listing.description}
                    </p>
                  )}

                  <div className="mt-6 border-t border-[#F0E3E9] pt-5">
                    <p className="text-2xl font-bold text-[#29232A]">
                      {formatNaira(listing.priceKobo)}
                    </p>

                    {listing.pricingUnit && (
                      <p className="mt-1 text-sm text-[#737373]">
                        per {listing.pricingUnit}
                      </p>
                    )}
                  </div>

                  <AddToCartButton
                    listingId={listing.id}
                    listingTitle={listing.title}
                    priceKobo={listing.priceKobo}
                    pricingUnit={listing.pricingUnit}
                    totalQuantity={listing.totalQuantity}
                    canAddToCart={canAddToCart}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-[#F0E3E9] bg-white px-8 py-12 text-center">
            <h3 className="font-bold text-[#29232A]">
              No listings available yet
            </h3>

            <p className="mt-2 text-sm text-[#737373]">
              This vendor has not added any active and available listings.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
