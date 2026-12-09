export const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

export type NigerianState = (typeof nigerianStates)[number];

/**
 * Canonical list of Nigerian states + Federal Capital Territory used across
 * customer profiles, signup, vendor discovery, and location filters.
 */
export const marketplaceNigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

export type MarketplaceNigerianState =
  (typeof marketplaceNigerianStates)[number];

const FCT_ALIASES = new Set([
  "fct",
  "f.c.t",
  "f.c.t.",
  "fct abuja",
  "fct - abuja",
  "fct-abuja",
  "abuja",
  "abuja fct",
  "federal capital territory",
  "federal capital territory abuja",
]);

const CANONICAL_STATE_BY_LOWER = new Map<string, MarketplaceNigerianState>(
  marketplaceNigerianStates.map((state) => [state.toLowerCase(), state])
);

export function normalizeNigerianState(
  rawState: string | null | undefined
): string {
  const trimmed = String(rawState ?? "")
    .trim()
    .replace(/\s+/g, " ");

  if (!trimmed) {
    return "";
  }

  const lower = trimmed.toLowerCase();

  if (FCT_ALIASES.has(lower)) {
    return "Federal Capital Territory";
  }

  const directMatch = CANONICAL_STATE_BY_LOWER.get(lower);
  if (directMatch) {
    return directMatch;
  }

  if (lower.endsWith(" state")) {
    const withoutSuffix = lower.slice(0, -6).trim();
    const suffixMatch = CANONICAL_STATE_BY_LOWER.get(withoutSuffix);
    if (suffixMatch) {
      return suffixMatch;
    }
  }

  return trimmed;
}

export function isValidMarketplaceState(
  state: string | null | undefined
): state is MarketplaceNigerianState {
  const normalized = normalizeNigerianState(state);
  return CANONICAL_STATE_BY_LOWER.has(normalized.toLowerCase());
}

/**
 * Returns all equivalent stored state strings so database filters match
 * regardless of whether a record stored "FCT", "Abuja", "Federal Capital Territory",
 * or "<State> State".
 */
export function getStateFilterVariants(
  rawState: string | null | undefined
): string[] {
  const normalized = normalizeNigerianState(rawState);

  if (!normalized) {
    return [];
  }

  if (normalized === "Federal Capital Territory") {
    return [
      "Federal Capital Territory",
      "FCT",
      "FCT Abuja",
      "FCT - Abuja",
      "Abuja",
      "Abuja FCT",
    ];
  }

  return [normalized, `${normalized} State`];
}