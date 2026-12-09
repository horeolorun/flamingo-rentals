
import Image from "next/image";
import Link from "next/link";
import { Package, Tag } from "lucide-react";

import SearchBar from "@/components/SearchBar";
import VendorCard from "@/components/VendorCard";
import { db, ensureSampleVendors } from "@/app/lib/db";

export const dynamic = "force-dynamic";

function formatNaira(priceKobo: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(priceKobo / 100);
}

const categories = [
  {
    name: "Rentals",
    icon: "🪑",
    description: "Chairs, tables, tents and event equipment",
  },
  {
    name: "Catering",
    icon: "🍽️",
    description: "Food, drinks and catering services",
  },
  {
    name: "Decor",
    icon: "✨",
    description: "Beautiful styling for every occasion",
  },
  {
    name: "Photography & Video",
    icon: "📸",
    description: "Capture every important moment",
  },
  {
    name: "Sound & DJ",
    icon: "🎧",
    description: "Music, DJs and professional sound",
  },
  {
    name: "Venues",
    icon: "🏛️",
    description: "Find the perfect space for your event",
  },
];

export default async function Home() {
  /*
    LOAD REAL VENDORS FROM THE DATABASE

    For now:
    - Vendor must have an ACTIVE account.
    - Vendor must have at least one available listing.
    - We show only the first 3 vendors.

    Later this section will become genuinely
    "Popular Vendors" or "Top Rated Vendors"
    once ratings and completed bookings exist.
  */
  await ensureSampleVendors();

  const [vendorProfiles, sampleBundles] = await Promise.all([
    db.vendorProfile.findMany({
      include: {
        user: true,
        listings: {
          where: {
            isAvailable: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
    db.vendorBundle.findMany({
      where: {
        status: "ACTIVE",
        vendorProfile: {
          kycStatus: "VERIFIED",
          user: {
            status: "ACTIVE",
          },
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
      take: 3,
      include: {
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
          },
        },
        items: {
          include: {
            listing: {
              select: {
                id: true,
                title: true,
                priceKobo: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const featuredVendors = vendorProfiles
    .filter(
      (profile) =>
        profile.user.role === "VENDOR" &&
        profile.user.status === "ACTIVE" &&
        profile.listings.length > 0
    )
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 6)
    .map((profile) => ({
      id: profile.id,
      slug: profile.id,
      businessName:
        profile.businessName?.trim() ||
        `${profile.user.fullName}'s Business`,
      segments: profile.segments,
      listingCount: profile.listings.length,
      verified: profile.kycStatus === "VERIFIED",
      imageUrl: profile.logoUrl || "/home/hero-venue.jpg",
    }));

  return (
    <main className="bg-[#FFF9FB]">
      {/* ====================================== */}
      {/* HERO */}
      {/* ====================================== */}
      <section className="relative w-full overflow-x-hidden bg-gradient-to-br from-[#FCEBF2] via-white to-[#FFF6F9]">
        <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-[#B60152]/10 blur-3xl" />

        <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#F8DCE8]/50 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:px-8 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:px-10">
          {/* LEFT SIDE */}
          <div className="min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#B60152]/10 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#B60152] shadow-sm backdrop-blur sm:px-4 sm:text-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
              <span>Plan better events with trusted vendors</span>
            </div>

            <h1 className="mt-6 max-w-2xl text-3xl font-bold leading-[1.08] tracking-tight text-gray-950 sm:mt-7 sm:text-5xl sm:leading-[1.02] md:text-6xl lg:text-[64px]">
              Everything your event needs,
              <span className="block text-[#B60152]">
                all in one place.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:mt-6 sm:text-lg sm:leading-8">
              Discover trusted event vendors, compare services and
              build your perfect event from one simple marketplace.
            </p>

            {/* SEARCH */}
            <div className="mt-7 max-w-2xl rounded-2xl border border-white/70 bg-white p-2 shadow-xl shadow-[#B60152]/5 sm:mt-8 sm:rounded-3xl sm:p-3">
              <SearchBar />
            </div>

            {/* TRUST POINTS */}
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-gray-500 sm:gap-x-7 sm:gap-y-3">
              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Verified vendors
              </span>

              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Multiple services
              </span>

              <span className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                One booking cart
              </span>
            </div>
          </div>

          {/* RIGHT SIDE - IMAGE COLLAGE */}
          <div className="relative mx-auto hidden h-[520px] w-full max-w-[520px] lg:block">
            {/* MAIN IMAGE */}
            <div className="absolute right-0 top-0 h-[390px] w-[80%] overflow-hidden rounded-[32px] shadow-2xl shadow-[#B60152]/10">
              <Image
                src="/home/hero-venue.jpg"
                alt="Beautifully decorated event venue"
                fill
                priority
                sizes="520px"
                className="object-cover"
              />
            </div>

            {/* CATERING IMAGE */}
            <div className="absolute bottom-0 left-0 h-[230px] w-[48%] overflow-hidden rounded-[28px] border-8 border-white shadow-xl">
              <Image
                src="/home/hero-catering.jpg"
                alt="Event catering display"
                fill
                sizes="280px"
                className="object-cover"
              />
            </div>

            {/* DETAIL IMAGE */}
            <div className="absolute bottom-8 right-0 h-[190px] w-[38%] overflow-hidden rounded-[26px] border-8 border-white shadow-xl">
              <Image
                src="/home/hero-detail.jpg"
                alt="Elegant event table setting"
                fill
                sizes="220px"
                className="object-cover"
              />
            </div>

            {/* FLOATING RATING CARD */}
            <div className="absolute left-3 top-16 rounded-2xl bg-white px-5 py-4 shadow-xl">
              <p className="text-sm font-semibold text-gray-900">
                ★ 4.9
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Top-rated vendors
              </p>
            </div>

            {/* VERIFIED CARD */}
            <div className="absolute right-5 top-[385px] rounded-2xl bg-white px-5 py-3 shadow-xl">
              <p className="text-sm font-semibold text-green-700">
                ✓ Verified vendors
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================== */}
      {/* EXPLORE / CATEGORIES */}
      {/* ====================================== */}
      <section
        id="explore"
        className="scroll-mt-28 mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
              Explore
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              What are you looking for?
            </h2>

            <p className="mt-3 text-gray-500">
              Browse vendors by the services you need for your event.
            </p>
          </div>

          <Link
            href="/customer/vendors"
            className="text-sm font-semibold text-[#B60152] transition hover:text-[#C40032]"
          >
            View all vendors →
          </Link>
        </div>

        {/* CATEGORY CARDS */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/customer/vendors?segment=${encodeURIComponent(
                category.name
              )}`}
              className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#F8DCE8] hover:shadow-lg hover:shadow-[#B60152]/5"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF6F9] text-2xl transition group-hover:scale-105 group-hover:bg-[#F8DCE8]">
                {category.icon}
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900 transition group-hover:text-[#B60152]">
                {category.name}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {category.description}
              </p>

              <p className="mt-5 text-sm font-semibold text-[#B60152]">
                Explore {category.name} →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ====================================== */}
      {/* FEATURED VENDORS */}
      {/* ====================================== */}
      <section
        id="featured-vendors"
        className="border-y border-gray-100 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
                Discover
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Featured vendors
              </h2>

              <p className="mt-3 max-w-2xl text-gray-500">
                Discover a selection of event businesses currently
                available on Flamingo.
              </p>
            </div>

            <Link
              href="/customer/vendors"
              className="text-sm font-semibold text-[#B60152] transition hover:text-[#C40032]"
            >
              Browse all vendors →
            </Link>
          </div>

          {featuredVendors.length > 0 ? (
            <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredVendors.map((vendor) => (
                <VendorCard
                  key={vendor.id}
                  businessName={vendor.businessName}
                  slug={vendor.slug}
                  segments={vendor.segments}
                  listingCount={vendor.listingCount}
                  verified={vendor.verified}
                  imageUrl={vendor.imageUrl}
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-dashed border-[#F0C6D7] bg-[#FFF6F9] px-8 py-12 text-center">
              <h3 className="text-xl font-bold text-gray-900">
                Vendors are getting ready
              </h3>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500">
                Vendors with available listings will appear here
                automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ====================================== */}
      {/* FEATURED PACKAGES */}
      {/* ====================================== */}
      {sampleBundles.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 sm:pt-20">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
                Save on bundles
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Curated event packages
              </h2>

              <p className="mt-3 max-w-2xl text-gray-500">
                Book ready-made vendor bundles that combine essential event
                services at a discounted package price.
              </p>
            </div>

            <Link
              href="/customer/bundles"
              className="text-sm font-semibold text-[#B60152] transition hover:text-[#C40032]"
            >
              Browse all packages →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sampleBundles.map((bundle) => {
              const regularPriceKobo = bundle.items.reduce(
                (sum, item) => sum + item.listing.priceKobo * item.quantity,
                0
              );
              const savingsKobo = Math.max(
                0,
                regularPriceKobo - bundle.priceKobo
              );

              return (
                <Link
                  key={bundle.id}
                  href={`/customer/vendors/${bundle.vendorProfile.id}`}
                  className="group flex flex-col justify-between rounded-3xl border border-[#EAC6D5] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#B60152]/40 hover:shadow-lg hover:shadow-[#B60152]/5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-[#FCEBF2] px-3 py-1 text-xs font-semibold text-[#B60152]">
                        <Package className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {bundle.vendorProfile.businessName || "Package"}
                        </span>
                      </span>

                      {savingsKobo > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                          <Tag className="h-3 w-3" />
                          Save {formatNaira(savingsKobo)}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-gray-900 transition group-hover:text-[#B60152]">
                      {bundle.title}
                    </h3>

                    {bundle.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                        {bundle.description}
                      </p>
                    )}

                    <ul className="mt-4 space-y-1 rounded-2xl bg-[#FFF9FB] p-3.5 text-xs text-gray-700">
                      {bundle.items.slice(0, 3).map((entry) => (
                        <li
                          key={entry.id}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate">{entry.listing.title}</span>
                          <span className="shrink-0 font-semibold text-[#B60152]">
                            × {entry.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between border-t border-[#F0E3E9] pt-4">
                    <div>
                      <p className="text-xl font-bold text-gray-900">
                        {formatNaira(bundle.priceKobo)}
                      </p>
                      {savingsKobo > 0 && (
                        <p className="text-xs text-gray-400 line-through">
                          {formatNaira(regularPriceKobo)}
                        </p>
                      )}
                    </div>

                    <span className="text-sm font-semibold text-[#B60152]">
                      View package →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================== */}
      {/* HOW IT WORKS */}
      {/* ====================================== */}
      <section
        id="how-it-works"
        className="scroll-mt-28 mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#B60152]">
            Simple planning
          </p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
            From idea to event in three steps
          </h2>

          <p className="mt-3 text-gray-500">
            Flamingo helps you discover, organise and book everything
            your event needs.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {/* STEP 1 */}
          <div className="relative rounded-3xl border border-gray-100 bg-white p-7 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B60152] font-bold text-white">
              1
            </span>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Discover
            </h3>

            <p className="mt-2 leading-6 text-gray-500">
              Search by service, category and location to find vendors
              that fit your event.
            </p>
          </div>

          {/* STEP 2 */}
          <div className="relative rounded-3xl border border-gray-100 bg-white p-7 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B60152] font-bold text-white">
              2
            </span>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Build your event
            </h3>

            <p className="mt-2 leading-6 text-gray-500">
              Add services and products from different vendors to your
              booking cart.
            </p>
          </div>

          {/* STEP 3 */}
          <div className="relative rounded-3xl border border-gray-100 bg-white p-7 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B60152] font-bold text-white">
              3
            </span>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Book with confidence
            </h3>

            <p className="mt-2 leading-6 text-gray-500">
              Vendors review your requests before your booking is
              confirmed.
            </p>
          </div>
        </div>
      </section>

      {/* ====================================== */}
      {/* VENDOR CTA */}
      {/* ====================================== */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="relative min-h-[360px] overflow-hidden rounded-3xl sm:min-h-[420px] sm:rounded-[32px]">
          {/* BACKGROUND IMAGE */}
          <Image
            src="/home/vendor-cta.jpg"
            alt="Professional event setup"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />

          {/* PINK OVERLAY */}
         <div className="absolute inset-0 bg-gradient-to-r from-[#29232A]/90 via-[#29232A]/75 to-[#B60152]/30" />

          {/* CONTENT */}
          <div className="relative flex min-h-[360px] items-center px-5 py-10 sm:min-h-[420px] sm:px-8 sm:py-12 md:px-14">
            <div className="max-w-2xl text-white">
              <p className="text-sm font-semibold uppercase tracking-wide text-[#F8DCE8]">
                For event businesses
              </p>

              <h2 className="mt-3 text-3xl font-bold md:text-5xl">
                Grow your business with Flamingo
              </h2>

              <p className="mt-4 max-w-xl text-base leading-7 text-white/85 sm:mt-5 md:text-lg">
                Create listings, build packages, receive booking
                requests and connect with customers looking for
                exactly what you provide.
              </p>

              <Link
                href="/auth/signup"
                className="mt-7 inline-flex min-h-[44px] items-center rounded-xl bg-white px-6 py-3.5 font-semibold text-[#B60152] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFF6F9] hover:text-[#C40032] sm:mt-8"
              >
                Become a vendor
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
