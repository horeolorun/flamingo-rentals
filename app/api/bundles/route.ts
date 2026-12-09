import { NextResponse } from "next/server";

import {
  getStateFilterVariants,
  normalizeNigerianState,
} from "@/app/data/nigerianStates";
import { db, ensureSampleVendors } from "@/app/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureSampleVendors();

    const { searchParams } = new URL(request.url);
    const rawState = String(searchParams.get("state") ?? "").trim();
    const selectedState = normalizeNigerianState(rawState);
    const selectedCity = String(searchParams.get("city") ?? "").trim();
    const selectedCategory = String(searchParams.get("category") ?? "").trim();
    const search = String(searchParams.get("q") ?? "").trim();

    const stateVariants = getStateFilterVariants(selectedState);

    const vendorAndConditions = [
      ...(stateVariants.length > 0
        ? [
            {
              OR: stateVariants.map((variant) => ({
                state: {
                  equals: variant,
                  mode: "insensitive" as const,
                },
              })),
            },
          ]
        : []),
      ...(selectedCity
        ? [
            {
              city: {
                equals: selectedCity,
                mode: "insensitive" as const,
              },
            },
          ]
        : []),
    ];

    const bundles = await db.vendorBundle.findMany({
      where: {
        status: "ACTIVE",
        vendorProfile: {
          kycStatus: "VERIFIED",
          user: {
            status: "ACTIVE",
          },
          ...(vendorAndConditions.length > 0
            ? { AND: vendorAndConditions }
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
            state: true,
            city: true,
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
                isAvailable: true,
                status: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const filteredBundles = bundles.filter((bundle) => {
      if (selectedCategory) {
        const matchesCat = bundle.items.some(
          (item) =>
            item.listing.category.toLowerCase() ===
            selectedCategory.toLowerCase()
        );
        if (!matchesCat) return false;
      }

      if (search) {
        const needle = search.toLowerCase();
        const matchesTitle = bundle.title.toLowerCase().includes(needle);
        const matchesDesc = (bundle.description ?? "")
          .toLowerCase()
          .includes(needle);
        const matchesVendor = (bundle.vendorProfile.businessName ?? "")
          .toLowerCase()
          .includes(needle);
        const matchesItem = bundle.items.some((item) =>
          item.listing.title.toLowerCase().includes(needle)
        );
        if (!matchesTitle && !matchesDesc && !matchesVendor && !matchesItem) {
          return false;
        }
      }

      return true;
    });

    const enriched = filteredBundles.map((bundle) => {
      const regularPriceKobo = bundle.items.reduce(
        (sum, item) => sum + item.listing.priceKobo * item.quantity,
        0
      );
      const savingsKobo = Math.max(0, regularPriceKobo - bundle.priceKobo);
      let maxQuantity = 99;
      for (const item of bundle.items) {
        const stock = Math.max(1, item.listing.totalQuantity ?? 1);
        maxQuantity = Math.min(
          maxQuantity,
          Math.floor(stock / Math.max(1, item.quantity))
        );
      }

      return {
        ...bundle,
        regularPriceKobo,
        savingsKobo,
        maxQuantity: Math.max(0, maxQuantity),
      };
    });

    return NextResponse.json({
      data: enriched,
    });
  } catch (error) {
    console.error("Error fetching customer bundles:", error);

    return NextResponse.json(
      { error: "Unable to retrieve bundles." },
      { status: 500 }
    );
  }
}
