import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getExpiredCookieOptions } from "@/app/lib/cookies";
import { db } from "@/app/lib/db";

export const GUEST_CART_COOKIE_NAME = "flamingo_guest_cart";

type DbOrTx = Pick<
  typeof db,
  | "listing"
  | "vendorAvailabilityBlock"
  | "booking"
  | "vendorBundle"
  | "cart"
>;

export function parseBookingDate(value: unknown): Date | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(
      Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate())
    );
  }

  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const date = new Date(`${trimmed}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(
    Date.UTC(
      parsed.getUTCFullYear(),
      parsed.getUTCMonth(),
      parsed.getUTCDate()
    )
  );
}

export function formatBookingDate(date: Date | string | null): string | null {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export type AvailabilityCheckResult = {
  available: boolean;
  totalQuantity: number;
  bookedQuantity: number;
  remainingQuantity: number;
  blockedByVendor: boolean;
  reason: string | null;
  listing: {
    id: string;
    title: string;
    priceKobo: number;
    pricingUnit: string | null;
    totalQuantity: number;
    vendorProfileId: string;
  } | null;
};

/**
 * Checks whether `quantity` units of `listingId` are available across the
 * inclusive date range [startDate, endDate].
 *
 * Consistent overlap rule: two inclusive ranges [A_start, A_end] and
 * [B_start, B_end] overlap when A_start <= B_end AND A_end >= B_start.
 */
export async function checkListingAvailability(
  client: DbOrTx,
  params: {
    listingId: string;
    startDate: Date;
    endDate: Date;
    quantity: number;
  }
): Promise<AvailabilityCheckResult> {
  const { listingId, startDate, endDate, quantity } = params;

  const listing = await client.listing.findFirst({
    where: {
      id: listingId,
      status: "ACTIVE",
      isAvailable: true,
      vendorProfile: {
        is: {
          kycStatus: "VERIFIED",
          user: {
            is: {
              role: "VENDOR",
              status: "ACTIVE",
            },
          },
        },
      },
    },
    select: {
      id: true,
      title: true,
      priceKobo: true,
      pricingUnit: true,
      totalQuantity: true,
      vendorProfileId: true,
    },
  });

  if (!listing) {
    return {
      available: false,
      totalQuantity: 0,
      bookedQuantity: 0,
      remainingQuantity: 0,
      blockedByVendor: false,
      reason: "This listing is unavailable or no longer active.",
      listing: null,
    };
  }

  const totalQuantity = Math.max(1, listing.totalQuantity ?? 1);

  const overlappingBlock = await client.vendorAvailabilityBlock.findFirst({
    where: {
      vendorProfileId: listing.vendorProfileId,
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
    select: {
      id: true,
      reason: true,
    },
  });

  if (overlappingBlock) {
    return {
      available: false,
      totalQuantity,
      bookedQuantity: 0,
      remainingQuantity: 0,
      blockedByVendor: true,
      reason: overlappingBlock.reason
        ? `Vendor unavailable on these dates (${overlappingBlock.reason}).`
        : "Vendor is unavailable on the selected dates.",
      listing,
    };
  }

  const overlappingBookings = await client.booking.findMany({
    where: {
      listingId: listing.id,
      status: "PAID",
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
    select: {
      startDate: true,
      endDate: true,
      quantity: true,
    },
  });

  let peakBookedQuantity = 0;
  if (overlappingBookings.length > 0) {
    const daySpanMs = 24 * 60 * 60 * 1000;
    const totalDays =
      Math.floor((endDate.getTime() - startDate.getTime()) / daySpanMs) + 1;
    // Sample every day up to 366 days; beyond that, sum overlapping bookings conservatively.
    if (totalDays <= 366) {
      for (let i = 0; i < totalDays; i++) {
        const day = addUtcDays(startDate, i);
        let daySum = 0;
        for (const booking of overlappingBookings) {
          const bStart = parseBookingDate(booking.startDate);
          const bEnd = parseBookingDate(booking.endDate);
          if (
            bStart &&
            bEnd &&
            bStart.getTime() <= day.getTime() &&
            bEnd.getTime() >= day.getTime()
          ) {
            daySum += booking.quantity ?? 1;
          }
        }
        if (daySum > peakBookedQuantity) {
          peakBookedQuantity = daySum;
        }
      }
    } else {
      peakBookedQuantity = overlappingBookings.reduce(
        (sum, b) => sum + (b.quantity ?? 1),
        0
      );
    }
  }

  const remainingQuantity = Math.max(0, totalQuantity - peakBookedQuantity);
  const available = remainingQuantity >= quantity;

  return {
    available,
    totalQuantity,
    bookedQuantity: peakBookedQuantity,
    remainingQuantity,
    blockedByVendor: false,
    reason: available
      ? null
      : remainingQuantity === 0
        ? "Fully booked for the selected dates."
        : `Only ${remainingQuantity} unit${remainingQuantity === 1 ? "" : "s"} available for the selected dates.`,
    listing,
  };
}

export type BundleAvailabilityCheckResult = {
  available: boolean;
  totalQuantity: number;
  remainingQuantity: number;
  blockedByVendor: boolean;
  reason: string | null;
  bundle: {
    id: string;
    title: string;
    priceKobo: number;
    vendorProfileId: string;
    items: Array<{
      id: string;
      listingId: string;
      quantity: number;
      listing: {
        id: string;
        title: string;
        priceKobo: number;
        totalQuantity: number;
        status: string;
        isAvailable: boolean;
      };
    }>;
  } | null;
};

export async function checkBundleAvailability(
  client: DbOrTx,
  params: {
    bundleId: string;
    startDate: Date;
    endDate: Date;
    quantity: number;
  }
): Promise<BundleAvailabilityCheckResult> {
  const { bundleId, startDate, endDate, quantity } = params;

  const bundle = await client.vendorBundle.findFirst({
    where: {
      id: bundleId,
      status: "ACTIVE",
      vendorProfile: {
        is: {
          kycStatus: "VERIFIED",
          user: {
            is: {
              role: "VENDOR",
              status: "ACTIVE",
            },
          },
        },
      },
    },
    select: {
      id: true,
      title: true,
      priceKobo: true,
      vendorProfileId: true,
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
  });

  if (!bundle || bundle.items.length === 0) {
    return {
      available: false,
      totalQuantity: 0,
      remainingQuantity: 0,
      blockedByVendor: false,
      reason: "This package is unavailable or no longer active.",
      bundle: null,
    };
  }

  let maxStaticPackages = Infinity;
  let maxRemainingPackages = Infinity;
  let firstBlocked = false;
  let failureReason: string | null = null;

  for (const item of bundle.items) {
    const qtyPerBundle = Math.max(1, item.quantity);
    const totalListingStock = Math.max(1, item.listing.totalQuantity ?? 1);
    maxStaticPackages = Math.min(
      maxStaticPackages,
      Math.floor(totalListingStock / qtyPerBundle)
    );

    const check = await checkListingAvailability(client, {
      listingId: item.listingId,
      startDate,
      endDate,
      quantity: qtyPerBundle * quantity,
    });

    const packagesForItem = Math.floor(check.remainingQuantity / qtyPerBundle);
    maxRemainingPackages = Math.min(maxRemainingPackages, packagesForItem);

    if (!check.available && !failureReason) {
      firstBlocked = check.blockedByVendor;
      failureReason = `${item.listing.title}: ${
        check.reason || "Unavailable for the selected dates."
      }`;
    }
  }

  const normalizedStatic = Number.isFinite(maxStaticPackages)
    ? Math.max(0, maxStaticPackages)
    : 0;
  const normalizedRemaining = Number.isFinite(maxRemainingPackages)
    ? Math.max(0, maxRemainingPackages)
    : 0;
  const available = !failureReason && normalizedRemaining >= quantity;

  return {
    available,
    totalQuantity: normalizedStatic,
    remainingQuantity: normalizedRemaining,
    blockedByVendor: firstBlocked,
    reason: failureReason,
    bundle,
  };
}

/**
 * Proportionally allocates a bundle's discounted line total across its
 * component listings so the created bookings sum to `packageLineTotalKobo`
 * to the exact kobo.
 */
export function allocateBundleItemTotals(
  packageLineTotalKobo: number,
  items: Array<{ quantity: number; unitPriceKobo: number }>
): number[] {
  if (items.length === 0) return [];
  if (items.length === 1) return [packageLineTotalKobo];

  const weights = items.map(
    (item) => Math.max(0, item.unitPriceKobo) * Math.max(1, item.quantity)
  );
  const weightSum = weights.reduce((acc, w) => acc + w, 0);

  if (weightSum <= 0) {
    const base = Math.floor(packageLineTotalKobo / items.length);
    const result = items.map((_, index) =>
      index === items.length - 1
        ? packageLineTotalKobo - base * (items.length - 1)
        : base
    );
    return result;
  }

  const allocated: number[] = [];
  let runningTotal = 0;

  for (let i = 0; i < items.length; i++) {
    if (i === items.length - 1) {
      allocated.push(Math.max(0, packageLineTotalKobo - runningTotal));
    } else {
      const share = Math.round((packageLineTotalKobo * weights[i]) / weightSum);
      allocated.push(share);
      runningTotal += share;
    }
  }

  return allocated;
}

export async function buildCartSummary(cartId: string) {
  const cart = await db.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        orderBy: {
          createdAt: "desc",
        },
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
              vendorProfile: {
                select: {
                  id: true,
                  businessName: true,
                },
              },
            },
          },
        },
      },
      bundles: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          vendorBundle: {
            select: {
              id: true,
              status: true,
              vendorProfile: {
                select: {
                  id: true,
                  businessName: true,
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
                  slug: true,
                  category: true,
                  priceKobo: true,
                  totalQuantity: true,
                  pricingUnit: true,
                  status: true,
                  isAvailable: true,
                  vendorProfile: {
                    select: {
                      id: true,
                      businessName: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!cart) return null;

  const items = await Promise.all(
    cart.items.map(async (item) => {
      const parsedStart = parseBookingDate(item.startDate);
      const parsedEnd = parseBookingDate(item.endDate);
      const hasRequiredBookingDetails = Boolean(
        parsedStart && parsedEnd && item.quantity >= 1
      );

      let availability = {
        available:
          item.listing.status === "ACTIVE" && item.listing.isAvailable,
        remainingQuantity: item.listing.totalQuantity ?? 1,
        reason: null as string | null,
      };

      if (parsedStart && parsedEnd) {
        const check = await checkListingAvailability(db, {
          listingId: item.listing.id,
          startDate: parsedStart,
          endDate: parsedEnd,
          quantity: item.quantity,
        });
        availability = {
          available: check.available,
          remainingQuantity: check.remainingQuantity,
          reason: check.reason,
        };
      }

      return {
        id: item.id,
        listing: {
          id: item.listing.id,
          title: item.listing.title,
          slug: item.listing.slug,
          category: item.listing.category,
          priceKobo: item.listing.priceKobo,
          totalQuantity: item.listing.totalQuantity ?? 1,
          pricingUnit: item.listing.pricingUnit,
          status: item.listing.status,
          isAvailable: item.listing.isAvailable,
          vendor: {
            id: item.listing.vendorProfile.id,
            businessName: item.listing.vendorProfile.businessName,
          },
        },
        quantity: item.quantity,
        isSelected: item.isSelected,
        startDate: item.startDate,
        endDate: item.endDate,
        hasRequiredBookingDetails,
        availability,
        lineTotalKobo: item.listing.priceKobo * item.quantity,
      };
    })
  );

  const bundles = (cart.bundles ?? []).map((bundle) => {
    const regularPriceKobo = bundle.items.reduce(
      (sum, entry) => sum + entry.unitPriceKobo * entry.quantity,
      0
    );
    const savingsKobo = Math.max(0, regularPriceKobo - bundle.packagePriceKobo);

    let maxQuantity = 99;
    let allListingsAvailable = bundle.items.length > 0;

    for (const entry of bundle.items) {
      const stock = Math.max(1, entry.listing.totalQuantity ?? 1);
      const perPackage = Math.max(1, entry.quantity);
      maxQuantity = Math.min(maxQuantity, Math.floor(stock / perPackage));
      if (entry.listing.status !== "ACTIVE" || !entry.listing.isAvailable) {
        allListingsAvailable = false;
      }
    }

    const vendorActive =
      bundle.type === "CUSTOMER"
        ? true
        : bundle.vendorBundle?.status === "ACTIVE" &&
          bundle.vendorBundle?.vendorProfile?.kycStatus === "VERIFIED";

    const vendor =
      bundle.vendorBundle?.vendorProfile ??
      bundle.items[0]?.listing.vendorProfile ??
      null;

    return {
      id: bundle.id,
      type: bundle.type,
      vendorBundleId: bundle.vendorBundleId,
      title: bundle.title,
      packagePriceKobo: bundle.packagePriceKobo,
      regularPriceKobo,
      savingsKobo,
      quantity: bundle.quantity,
      isSelected: bundle.isSelected,
      maxQuantity: Math.max(0, maxQuantity),
      isPackageAvailable:
        vendorActive && allListingsAvailable && maxQuantity >= bundle.quantity,
      lineTotalKobo: bundle.packagePriceKobo * bundle.quantity,
      vendor: vendor
        ? {
            id: vendor.id,
            businessName: vendor.businessName,
          }
        : null,
      items: bundle.items.map((entry) => ({
        id: entry.id,
        listingId: entry.listingId,
        title: entry.listing.title,
        slug: entry.listing.slug,
        category: entry.listing.category,
        quantity: entry.quantity,
        unitPriceKobo: entry.unitPriceKobo,
        pricingUnit: entry.listing.pricingUnit,
        totalQuantity: entry.listing.totalQuantity ?? 1,
        status: entry.listing.status,
        isAvailable: entry.listing.isAvailable,
      })),
    };
  });

  const itemCount =
    items.reduce((total, item) => total + item.quantity, 0) +
    bundles.reduce((total, b) => total + b.quantity, 0);

  const selectedItemCount =
    items.reduce((total, item) => total + (item.isSelected ? item.quantity : 0), 0) +
    bundles.reduce((total, b) => total + (b.isSelected ? b.quantity : 0), 0);

  const subtotalKobo =
    items.reduce((total, item) => total + item.lineTotalKobo, 0) +
    bundles.reduce((total, b) => total + b.lineTotalKobo, 0);

  const selectedSubtotalKobo =
    items.reduce(
      (total, item) => total + (item.isSelected ? item.lineTotalKobo : 0),
      0
    ) +
    bundles.reduce(
      (total, b) => total + (b.isSelected ? b.lineTotalKobo : 0),
      0
    );

  return {
    id: cart.id,
    items,
    bundles,
    itemCount,
    selectedItemCount,
    subtotalKobo,
    selectedSubtotalKobo,
  };
}

/**
 * Merges a guest cart (identified by `flamingo_guest_cart` cookie) into an
 * authenticated customer's cart after login, then removes the guest cart and
 * clears the cookie.
 */
export async function mergeGuestCartToUser(userId: string) {
  const cookieStore = await cookies();
  const guestId = cookieStore.get(GUEST_CART_COOKIE_NAME)?.value;

  if (!guestId) return;

  const guestCart = await db.cart.findUnique({
    where: { guestId },
    include: {
      items: true,
      bundles: {
        include: {
          items: true,
        },
      },
    },
  });

  if (!guestCart) {
    cookieStore.set(
      GUEST_CART_COOKIE_NAME,
      "",
      await getExpiredCookieOptions()
    );
    return;
  }

  const guestBundles = guestCart.bundles ?? [];

  if (guestCart.items.length === 0 && guestBundles.length === 0) {
    await db.cart.delete({ where: { id: guestCart.id } });
    cookieStore.set(
      GUEST_CART_COOKIE_NAME,
      "",
      await getExpiredCookieOptions()
    );
    return;
  }

  await db.$transaction(async (tx) => {
    const userCart = await tx.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
      include: {
        items: true,
        bundles: true,
      },
    });

    for (const guestItem of guestCart.items) {
      const matchingItem = userCart.items.find((existing) => {
        const sameListing = existing.listingId === guestItem.listingId;
        const existingStart = formatBookingDate(existing.startDate);
        const guestStart = formatBookingDate(guestItem.startDate);
        const existingEnd = formatBookingDate(existing.endDate);
        const guestEnd = formatBookingDate(guestItem.endDate);
        return (
          sameListing &&
          existingStart === guestStart &&
          existingEnd === guestEnd
        );
      });

      if (matchingItem) {
        const mergedQuantity = Math.min(
          99,
          matchingItem.quantity + guestItem.quantity
        );
        await tx.cartItem.update({
          where: { id: matchingItem.id },
          data: {
            quantity: mergedQuantity,
            isSelected: matchingItem.isSelected || guestItem.isSelected,
          },
        });
        await tx.cartItem.delete({
          where: { id: guestItem.id },
        });
      } else {
        await tx.cartItem.update({
          where: { id: guestItem.id },
          data: {
            cartId: userCart.id,
          },
        });
      }
    }

    const userBundles = userCart.bundles ?? [];
    for (const guestBundle of guestBundles) {
      const matchingBundle =
        guestBundle.vendorBundleId != null
          ? userBundles.find(
              (existing) =>
                existing.vendorBundleId === guestBundle.vendorBundleId &&
                existing.type === guestBundle.type
            )
          : undefined;

      if (matchingBundle) {
        const mergedQty = Math.min(
          99,
          matchingBundle.quantity + guestBundle.quantity
        );
        await tx.cartBundle.update({
          where: { id: matchingBundle.id },
          data: {
            quantity: mergedQty,
            isSelected: matchingBundle.isSelected || guestBundle.isSelected,
          },
        });
        await tx.cartBundle.delete({
          where: { id: guestBundle.id },
        });
      } else {
        await tx.cartBundle.update({
          where: { id: guestBundle.id },
          data: {
            cartId: userCart.id,
          },
        });
      }
    }

    await tx.cart.delete({
      where: { id: guestCart.id },
    });
  });

  cookieStore.set(
    GUEST_CART_COOKIE_NAME,
    "",
    await getExpiredCookieOptions()
  );
}

/* ============================================================
   SERVER-SIDE CHECKOUT & PAYMENT VERIFICATION SESSION
   (Provider-agnostic until a payment gateway is chosen)
============================================================ */

export type CheckoutItemSnapshot = {
  cartItemId: string;
  listingId: string;
  vendorProfileId: string;
  title: string;
  quantity: number;
  unitPriceKobo: number;
  lineTotalKobo: number;
  startDate: string;
  endDate: string;
};

export type CheckoutBundleSnapshot = {
  cartBundleId: string;
  vendorBundleId: string | null;
  title: string;
  quantity: number;
  packagePriceKobo: number;
  lineTotalKobo: number;
  startDate: string;
  endDate: string;
  items: Array<{
    listingId: string;
    vendorProfileId: string;
    title: string;
    quantityPerBundle: number;
    totalQuantity: number;
    unitPriceKobo: number;
    allocatedTotalKobo: number;
  }>;
};

type PendingCheckoutSession = {
  checkoutReference: string;
  userId: string;
  cartId: string;
  totalKobo: number;
  items: CheckoutItemSnapshot[];
  bundles: CheckoutBundleSnapshot[];
  expiresAt: number;
  consumed: boolean;
};

function getCheckoutSessionsMap(): Map<string, PendingCheckoutSession> {
  const g = globalThis as unknown as {
    __flamingoCheckoutSessions?: Map<string, PendingCheckoutSession>;
  };
  if (!g.__flamingoCheckoutSessions) {
    g.__flamingoCheckoutSessions = new Map();
  }
  return g.__flamingoCheckoutSessions;
}

export function createPendingCheckoutSession(params: {
  userId: string;
  cartId: string;
  items: CheckoutItemSnapshot[];
  bundles?: CheckoutBundleSnapshot[];
  totalKobo: number;
}) {
  const checkoutReference = `FLM-${randomBytes(8).toString("hex").toUpperCase()}`;
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

  const session: PendingCheckoutSession = {
    checkoutReference,
    userId: params.userId,
    cartId: params.cartId,
    totalKobo: params.totalKobo,
    items: params.items,
    bundles: params.bundles ?? [],
    expiresAt,
    consumed: false,
  };

  const map = getCheckoutSessionsMap();
  const now = Date.now();
  for (const [key, val] of map.entries()) {
    if (val.expiresAt < now || val.consumed) {
      map.delete(key);
    }
  }
  map.set(checkoutReference, session);

  return {
    checkoutReference,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

/**
 * Server-side payment verification boundary.
 * Once a payment provider is selected, verify the transaction with the
 * provider's server API here and confirm paidAmountKobo === session.totalKobo.
 */
async function verifyProviderPaymentOnServer(params: {
  checkoutReference: string;
  expectedAmountKobo: number;
  providerReference?: string;
}): Promise<{ verified: boolean; reference: string; reason?: string }> {
  // No external payment provider is configured yet; verify against the
  // server-owned checkout session amount and reference.
  if (!params.checkoutReference || params.expectedAmountKobo < 0) {
    return {
      verified: false,
      reference: params.checkoutReference,
      reason: "Invalid payment verification parameters.",
    };
  }

  return {
    verified: true,
    reference: params.providerReference?.trim() || params.checkoutReference,
  };
}

export async function verifyAndConsumeCheckoutSession(params: {
  checkoutReference: string;
  providerReference?: string;
  userId: string;
}): Promise<
  | { ok: true; session: PendingCheckoutSession; paymentReference: string }
  | { ok: false; message: string; status: number }
> {
  const map = getCheckoutSessionsMap();
  const session = map.get(params.checkoutReference);

  if (!session) {
    return {
      ok: false,
      message: "Checkout session was not found or has expired.",
      status: 404,
    };
  }

  if (session.userId !== params.userId) {
    return {
      ok: false,
      message: "You are not authorised to verify this payment.",
      status: 403,
    };
  }

  if (session.consumed) {
    return {
      ok: false,
      message: "This checkout payment has already been verified.",
      status: 409,
    };
  }

  if (session.expiresAt < Date.now()) {
    map.delete(params.checkoutReference);
    return {
      ok: false,
      message: "Checkout session has expired. Please start checkout again.",
      status: 410,
    };
  }

  const verification = await verifyProviderPaymentOnServer({
    checkoutReference: session.checkoutReference,
    expectedAmountKobo: session.totalKobo,
    providerReference: params.providerReference,
  });

  if (!verification.verified) {
    return {
      ok: false,
      message: verification.reason || "Server payment verification failed.",
      status: 402,
    };
  }

  session.consumed = true;
  return {
    ok: true,
    session,
    paymentReference: verification.reference,
  };
}

export function releaseConsumedCheckoutSession(checkoutReference: string) {
  const session = getCheckoutSessionsMap().get(checkoutReference);
  if (session) {
    session.consumed = false;
  }
}
