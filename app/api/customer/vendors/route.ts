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
    const segment = String(searchParams.get("segment") ?? "").trim();
    const search = String(searchParams.get("q") ?? "").trim();

    const stateVariants = getStateFilterVariants(selectedState);

    const andConditions = [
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
      ...(search
        ? [
            {
              OR: [
                {
                  businessName: {
                    contains: search,
                    mode: "insensitive" as const,
                  },
                },
                {
                  user: {
                    fullName: {
                      contains: search,
                      mode: "insensitive" as const,
                    },
                  },
                },
                {
                  listings: {
                    some: {
                      status: "ACTIVE" as const,
                      isAvailable: true,
                      OR: [
                        {
                          title: {
                            contains: search,
                            mode: "insensitive" as const,
                          },
                        },
                        {
                          category: {
                            contains: search,
                            mode: "insensitive" as const,
                          },
                        },
                      ],
                    },
                  },
                },
              ],
            },
          ]
        : []),
    ];

    const vendorProfiles = await db.vendorProfile.findMany({
      where: {
        user: {
          role: "VENDOR",
          status: "ACTIVE",
        },
        ...(segment
          ? {
              segments: {
                has: segment,
              },
            }
          : {}),
        ...(andConditions.length > 0 ? { AND: andConditions } : {}),
      },

      include: {
        user: true,

        listings: {
          where: {
            isAvailable: true,
          },

          orderBy: {
            createdAt: "desc",
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    const vendors = vendorProfiles.map((profile) => ({
      id: profile.id,
      slug: profile.id,
      businessName:
        profile.businessName?.trim() || `${profile.user.fullName}'s Business`,
      segments: profile.segments,
      state: normalizeNigerianState(profile.state) || profile.state,
      city: profile.city,
      country: profile.country,
      averageRating: profile.averageRating,
      reviewCount: profile.reviewCount,
      verified: profile.kycStatus === "VERIFIED",
      listingCount: profile.listings.length,
      imageUrl: profile.logoUrl || "/home/hero-venue.jpg",
    }));

    return NextResponse.json({
      data: vendors,

      meta: {
        count: vendors.length,
      },
    });
  } catch (error) {
    console.error("Customer vendors API error:", error);

    return NextResponse.json(
      {
        message: "Could not load vendors.",
      },
      {
        status: 500,
      }
    );
  }
}