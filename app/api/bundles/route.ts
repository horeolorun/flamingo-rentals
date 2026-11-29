
import { NextResponse } from "next/server";
import { db, ensureSampleVendors } from "@/app/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSampleVendors();

    const bundles = await db.vendorBundle.findMany({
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

    const enriched = bundles.map((bundle) => {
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
