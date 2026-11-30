import "dotenv/config";
import { db } from "../app/lib/db";
import { SAMPLE_BUNDLES, SAMPLE_VENDORS } from "../app/data/seedVendors";

async function main() {
  for (const entry of SAMPLE_VENDORS) {
    const user = await db.user.upsert({
      where: { email: entry.user.email },
      update: {
        fullName: entry.user.fullName,
        state: entry.user.state,
        city: entry.user.city,
        role: "VENDOR",
        status: "ACTIVE",
      },
      create: {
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
        emailVerifiedAt: new Date(),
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

    for (const listing of entry.listings) {
      await db.listing.upsert({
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
    }
  }

  for (const bundle of SAMPLE_BUNDLES) {
    const existing = await db.vendorBundle.findUnique({
      where: { id: bundle.id },
    });

    if (existing) {
      await db.vendorBundle.update({
        where: { id: bundle.id },
        data: {
          title: bundle.title,
          description: bundle.description,
          priceKobo: bundle.priceKobo,
          status: bundle.status,
        },
      });
    } else {
      await db.vendorBundle.create({
        data: {
          id: bundle.id,
          vendorProfileId: bundle.vendorProfileId,
          title: bundle.title,
          description: bundle.description,
          priceKobo: bundle.priceKobo,
          status: bundle.status,
          items: {
            create: bundle.items.map((item) => ({
              id: item.id,
              listingId: item.listingId,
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
