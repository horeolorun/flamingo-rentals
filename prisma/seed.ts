import "dotenv/config";
import { db } from "../app/lib/db";
import { SAMPLE_BUNDLES, SAMPLE_VENDORS } from "../app/data/seedVendors";

async function main() {
  const now = new Date();
  const profileIdMap = new Map<string, string>();
  const listingIdMap = new Map<string, string>();

  for (const entry of SAMPLE_VENDORS) {
    const existingUser = await db.user.findFirst({
      where: {
        OR: [
          { email: entry.user.email },
          { phone: entry.user.phone },
          { id: entry.user.id },
        ],
      },
    });

    const user = existingUser
      ? await db.user.update({
          where: { id: existingUser.id },
          data: {
            fullName: entry.user.fullName,
            state: entry.user.state,
            city: entry.user.city,
            role: "VENDOR",
            status: "ACTIVE",
          },
        })
      : await db.user.create({
          data: {
            id: entry.user.id,
            fullName: entry.user.fullName,
            state: entry.user.state,
            city: entry.user.city,
            email: entry.user.email,
            phone: entry.user.phone,
            passwordHash: null,
            marketingEmailsOptIn: false,
            role: "VENDOR",
            status: "ACTIVE",
            emailVerifiedAt: now,
          },
        });

    const profile = await db.vendorProfile.upsert({
      where: { userId: user.id },
      update: {
        businessName: entry.profile.businessName,
        logoUrl: entry.profile.logoUrl,
        isFeatured: entry.profile.isFeatured,
        primaryCategory: entry.profile.primaryCategory,
        segments: entry.profile.segments,
        country: entry.profile.country,
        state: entry.profile.state,
        city: entry.profile.city,
        averageRating: entry.profile.averageRating,
        reviewCount: entry.profile.reviewCount,
        kycStatus: "VERIFIED",
        payoutStatus: "VERIFIED",
      },
      create: {
        id: entry.profile.id,
        userId: user.id,
        businessName: entry.profile.businessName,
        logoUrl: entry.profile.logoUrl,
        isFeatured: entry.profile.isFeatured,
        primaryCategory: entry.profile.primaryCategory,
        segments: entry.profile.segments,
        country: entry.profile.country,
        state: entry.profile.state,
        city: entry.profile.city,
        averageRating: entry.profile.averageRating,
        reviewCount: entry.profile.reviewCount,
        kycStatus: "VERIFIED",
        payoutStatus: "VERIFIED",
      },
    });

    profileIdMap.set(entry.profile.id, profile.id);

    for (const listing of entry.listings) {
      const upsertedListing = await db.listing.upsert({
        where: {
          vendorProfileId_slug: {
            vendorProfileId: profile.id,
            slug: listing.slug,
          },
        },
        update: {
          title: listing.title,
          description: listing.description,
          category: listing.category,
          priceKobo: listing.priceKobo,
          totalQuantity: listing.totalQuantity,
          pricingUnit: listing.pricingUnit,
          status: "ACTIVE",
          isAvailable: true,
        },
        create: {
          id: listing.id,
          vendorProfileId: profile.id,
          title: listing.title,
          slug: listing.slug,
          description: listing.description,
          category: listing.category,
          priceKobo: listing.priceKobo,
          totalQuantity: listing.totalQuantity,
          pricingUnit: listing.pricingUnit,
          status: "ACTIVE",
          isAvailable: true,
        },
      });

      listingIdMap.set(listing.id, upsertedListing.id);
    }
  }

  for (const bundle of SAMPLE_BUNDLES) {
    const targetVendorProfileId =
      profileIdMap.get(bundle.vendorProfileId) ?? bundle.vendorProfileId;

    const existing = await db.vendorBundle.findFirst({
      where: {
        OR: [
          { id: bundle.id },
          {
            vendorProfileId: targetVendorProfileId,
            title: bundle.title,
          },
        ],
      },
    });

    if (existing) {
      await db.vendorBundle.update({
        where: { id: existing.id },
        data: {
          title: bundle.title,
          description: bundle.description,
          priceKobo: bundle.priceKobo,
          status: bundle.status,
        },
      });

      for (const item of bundle.items) {
        const targetListingId =
          listingIdMap.get(item.listingId) ?? item.listingId;
        await db.vendorBundleItem.upsert({
          where: {
            bundleId_listingId: {
              bundleId: existing.id,
              listingId: targetListingId,
            },
          },
          update: {
            quantity: item.quantity,
          },
          create: {
            id: item.id,
            bundleId: existing.id,
            listingId: targetListingId,
            quantity: item.quantity,
          },
        });
      }
    } else {
      await db.vendorBundle.create({
        data: {
          id: bundle.id,
          vendorProfileId: targetVendorProfileId,
          title: bundle.title,
          description: bundle.description,
          priceKobo: bundle.priceKobo,
          status: bundle.status,
          items: {
            create: bundle.items.map((item) => ({
              id: item.id,
              listingId: listingIdMap.get(item.listingId) ?? item.listingId,
              quantity: item.quantity,
            })),
          },
        },
      });
    }
  }

  console.log(
    `Seeded ${SAMPLE_VENDORS.length} sample vendors and ${SAMPLE_BUNDLES.length} sample bundles.`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed sample vendors and bundles:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
