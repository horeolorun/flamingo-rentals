import { NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";
import {
  allocateBundleItemTotals,
  checkListingAvailability,
  formatBookingDate,
  parseBookingDate,
  type CheckoutBundleSnapshot,
  type CheckoutItemSnapshot,
} from "@/app/lib/booking";
import {
  initiateFlutterwavePayment,
  newCheckoutReference,
} from "@/app/lib/payment";

export const runtime = "nodejs";

type BundleDateRangeInput = {
  startDate?: unknown;
  endDate?: unknown;
};

type CheckoutRequestBody = {
  bundleDates?: Record<string, BundleDateRangeInput>;
};

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          message: "Please sign in to proceed to checkout.",
          requiresAuth: true,
        },
        { status: 401 }
      );
    }

    if (currentUser.role !== "CUSTOMER") {
      return NextResponse.json(
        { message: "Only customer accounts can complete bookings." },
        { status: 403 }
      );
    }

    let bundleDates: Record<string, BundleDateRangeInput> = {};
    try {
      const rawText = await request.text();
      if (rawText.trim()) {
        const parsed = JSON.parse(rawText) as CheckoutRequestBody;
        if (parsed.bundleDates && typeof parsed.bundleDates === "object") {
          bundleDates = parsed.bundleDates;
        }
      }
    } catch {
      return NextResponse.json(
        { message: "Invalid checkout request payload." },
        { status: 400 }
      );
    }

    const cart = await db.cart.findUnique({
      where: { userId: currentUser.id },
      include: {
        items: {
          where: { isSelected: true },
          include: {
            listing: {
              select: {
                id: true,
                title: true,
                priceKobo: true,
                totalQuantity: true,
                status: true,
                isAvailable: true,
                vendorProfileId: true,
              },
            },
          },
        },
        bundles: {
          where: { isSelected: true },
          include: {
            vendorBundle: {
              select: {
                id: true,
                status: true,
                vendorProfile: {
                  select: {
                    kycStatus: true,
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
                    priceKobo: true,
                    totalQuantity: true,
                    status: true,
                    isAvailable: true,
                    vendorProfileId: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const selectedItems = cart?.items ?? [];
    const selectedBundles = cart?.bundles ?? [];

    if (!cart || (selectedItems.length === 0 && selectedBundles.length === 0)) {
      return NextResponse.json(
        {
          message:
            "Select at least one item or package in your cart before checking out.",
        },
        { status: 400 }
      );
    }

    type DemandEntry = {
      label: string;
      listingId: string;
      startDate: Date;
      endDate: Date;
      quantity: number;
    };

    const demandEntries: DemandEntry[] = [];
    const itemSnapshots: CheckoutItemSnapshot[] = [];
    const bundleSnapshots: CheckoutBundleSnapshot[] = [];

    for (const item of selectedItems) {
      const startDate = parseBookingDate(item.startDate);
      const endDate = parseBookingDate(item.endDate);

      if (!startDate || !endDate) {
        return NextResponse.json(
          {
            message: `"${item.listing.title}" is missing required booking dates. Edit its booking details before checkout.`,
          },
          { status: 400 }
        );
      }

      if (endDate.getTime() < startDate.getTime()) {
        return NextResponse.json(
          {
            message: `"${item.listing.title}" has an invalid date range.`,
          },
          { status: 400 }
        );
      }

      demandEntries.push({
        label: item.listing.title,
        listingId: item.listingId,
        startDate,
        endDate,
        quantity: item.quantity,
      });

      itemSnapshots.push({
        cartItemId: item.id,
        listingId: item.listing.id,
        vendorProfileId: item.listing.vendorProfileId,
        title: item.listing.title,
        quantity: item.quantity,
        unitPriceKobo: item.listing.priceKobo,
        lineTotalKobo: item.listing.priceKobo * item.quantity,
        startDate: formatBookingDate(startDate)!,
        endDate: formatBookingDate(endDate)!,
      });
    }

    for (const bundle of selectedBundles) {
      if (
        bundle.type === "VENDOR" &&
        (bundle.vendorBundle?.status !== "ACTIVE" ||
          bundle.vendorBundle?.vendorProfile?.kycStatus !== "VERIFIED")
      ) {
        return NextResponse.json(
          {
            message: `"${bundle.title}" is no longer available from this vendor.`,
          },
          { status: 409 }
        );
      }

      if (!bundle.items || bundle.items.length === 0) {
        return NextResponse.json(
          {
            message: `"${bundle.title}" has no component listings.`,
          },
          { status: 400 }
        );
      }

      const dateInput = bundleDates[bundle.id];
      const startDate = parseBookingDate(dateInput?.startDate);
      const endDate = parseBookingDate(dateInput?.endDate);

      if (!startDate || !endDate) {
        return NextResponse.json(
          {
            message: `"${bundle.title}" is missing required event dates. Add booking details before checkout.`,
          },
          { status: 400 }
        );
      }

      if (endDate.getTime() < startDate.getTime()) {
        return NextResponse.json(
          {
            message: `"${bundle.title}" has an invalid date range.`,
          },
          { status: 400 }
        );
      }

      const bundleLineTotalKobo = bundle.packagePriceKobo * bundle.quantity;
      const allocations = allocateBundleItemTotals(
        bundleLineTotalKobo,
        bundle.items.map((entry) => ({
          quantity: entry.quantity,
          unitPriceKobo: entry.unitPriceKobo,
        }))
      );

      const snapshotItems: CheckoutBundleSnapshot["items"] = [];

      bundle.items.forEach((entry, index) => {
        const totalItemQty = entry.quantity * bundle.quantity;

        demandEntries.push({
          label: `${bundle.title} (${entry.listing.title})`,
          listingId: entry.listingId,
          startDate,
          endDate,
          quantity: totalItemQty,
        });

        snapshotItems.push({
          listingId: entry.listingId,
          vendorProfileId: entry.listing.vendorProfileId,
          title: entry.listing.title,
          quantityPerBundle: entry.quantity,
          totalQuantity: totalItemQty,
          unitPriceKobo: entry.unitPriceKobo,
          allocatedTotalKobo: allocations[index] ?? 0,
        });
      });

      bundleSnapshots.push({
        cartBundleId: bundle.id,
        vendorBundleId: bundle.vendorBundleId,
        title: bundle.title,
        quantity: bundle.quantity,
        packagePriceKobo: bundle.packagePriceKobo,
        lineTotalKobo: bundleLineTotalKobo,
        startDate: formatBookingDate(startDate)!,
        endDate: formatBookingDate(endDate)!,
        items: snapshotItems,
      });
    }

    // Check overlapping demand across ALL selected items and ALL bundle items
    for (const demand of demandEntries) {
      const combinedQtyForRange = demandEntries.reduce((sum, other) => {
        if (other.listingId !== demand.listingId) return sum;
        if (
          other.startDate.getTime() <= demand.endDate.getTime() &&
          other.endDate.getTime() >= demand.startDate.getTime()
        ) {
          return sum + other.quantity;
        }
        return sum;
      }, 0);

      const availability = await checkListingAvailability(db, {
        listingId: demand.listingId,
        startDate: demand.startDate,
        endDate: demand.endDate,
        quantity: combinedQtyForRange,
      });

      if (!availability.available) {
        return NextResponse.json(
          {
            message: `${demand.label}: ${
              availability.reason || "Not available for the selected dates."
            }`,
          },
          { status: 409 }
        );
      }
    }

    const totalKobo =
      itemSnapshots.reduce((sum, item) => sum + item.lineTotalKobo, 0) +
      bundleSnapshots.reduce((sum, bundle) => sum + bundle.lineTotalKobo, 0);

    if (!Number.isSafeInteger(totalKobo) || totalKobo <= 0) {
      return NextResponse.json(
        { message: "Checkout total is invalid." },
        { status: 400 }
      );
    }

    if (!currentUser.email) {
      return NextResponse.json(
        { message: "A verified email address is required for payment." },
        { status: 400 }
      );
    }

    const checkoutReference = newCheckoutReference();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const checkout = await db.checkoutSession.create({
      data: {
        checkoutReference,
        userId: currentUser.id,
        cartId: cart.id,
        totalKobo,
        currency: "NGN",
        items: itemSnapshots as never,
        bundles: bundleSnapshots as never,
        status: "PENDING_PAYMENT",
        expiresAt,
      },
    });

    try {
      const paymentUrl = await initiateFlutterwavePayment({
        reference: checkoutReference,
        amountKobo: totalKobo,
        email: currentUser.email,
        name: currentUser.fullName,
        phone: currentUser.phone,
      });

      await db.checkoutSession.update({
        where: { id: checkout.id },
        data: { paymentUrl },
      });

      return NextResponse.json({
        data: {
          checkoutReference,
          expiresAt: expiresAt.toISOString(),
          amountKobo: totalKobo,
          currency: "NGN",
          paymentUrl,
          items: itemSnapshots,
          bundles: bundleSnapshots,
        },
      });
    } catch (initError) {
      await db.checkoutSession
        .update({
          where: { id: checkout.id },
          data: { status: "PAYMENT_FAILED" },
        })
        .catch(() => {});
      throw initError;
    }
  } catch (error) {
    console.error("Booking checkout initiation error:", error);

    return NextResponse.json(
      { message: "Could not start checkout." },
      { status: 500 }
    );
  }
}
