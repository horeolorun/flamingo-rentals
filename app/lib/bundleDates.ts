export type StoredBundleDateRange = {
  startDate: string;
  endDate: string;
};

const STORAGE_KEY = "flamingo_cart_bundle_dates";

export function readStoredBundleDates(): Record<string, StoredBundleDateRange> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, StoredBundleDateRange> = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (
        val &&
        typeof val === "object" &&
        typeof (val as StoredBundleDateRange).startDate === "string" &&
        typeof (val as StoredBundleDateRange).endDate === "string"
      ) {
        result[key] = {
          startDate: (val as StoredBundleDateRange).startDate,
          endDate: (val as StoredBundleDateRange).endDate,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveStoredBundleDates(
  cartBundleId: string,
  range: StoredBundleDateRange
) {
  if (typeof window === "undefined" || !cartBundleId) return;
  try {
    const current = readStoredBundleDates();
    current[cartBundleId] = {
      startDate: range.startDate,
      endDate: range.endDate,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeStoredBundleDates(cartBundleId: string) {
  if (typeof window === "undefined" || !cartBundleId) return;
  try {
    const current = readStoredBundleDates();
    if (cartBundleId in current) {
      delete current[cartBundleId];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
  } catch {
    // Ignore storage errors
  }
}
