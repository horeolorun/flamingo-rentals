export const CORS_ALLOWED_METHODS =
  "GET, POST, PUT, PATCH, DELETE, OPTIONS";

export const CORS_ALLOWED_HEADERS =
  "Content-Type, Authorization, X-Requested-With";

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:8081",
  "http://127.0.0.1:8081",
  "http://localhost:19006",
  "http://127.0.0.1:19006",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://flamingo-rentals.vercel.app",
];

const LOCALHOST_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/i;

function normalizeOrigin(rawValue: string | undefined | null): string | null {
  if (!rawValue) {
    return null;
  }

  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

function parseOriginList(rawList: string | undefined): string[] {
  if (!rawList) {
    return [];
  }

  return rawList
    .split(",")
    .map((entry) => normalizeOrigin(entry))
    .filter((origin): origin is string => Boolean(origin));
}

export function getAllowedOrigins(requestHeaders?: Headers): Set<string> {
  const allowed = new Set<string>();

  for (const origin of DEFAULT_ALLOWED_ORIGINS) {
    const normalized = normalizeOrigin(origin);
    if (normalized) {
      allowed.add(normalized);
    }
  }

  const envListSources = [
    process.env.MOBILE_WEB_ORIGIN,
    process.env.CORS_ALLOWED_ORIGINS,
  ];

  for (const source of envListSources) {
    for (const origin of parseOriginList(source)) {
      allowed.add(origin);
    }
  }

  const singleEnvSources = [
    process.env.APP_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];

  for (const source of singleEnvSources) {
    const normalized = normalizeOrigin(source);
    if (normalized) {
      allowed.add(normalized);
    }
  }

  if (requestHeaders) {
    const forwardedHost = requestHeaders
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();
    const host = forwardedHost || requestHeaders.get("host")?.trim();
    const forwardedProto = requestHeaders
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      ?.toLowerCase();

    if (host) {
      const protocol =
        forwardedProto === "http" || forwardedProto === "https"
          ? forwardedProto
          : host.startsWith("localhost") || host.startsWith("127.0.0.1")
            ? "http"
            : "https";
      const selfOrigin = normalizeOrigin(`${protocol}://${host}`);
      if (selfOrigin) {
        allowed.add(selfOrigin);
      }
    }
  }

  return allowed;
}

export function resolveAllowedOrigin(
  rawOrigin: string | null | undefined,
  requestHeaders?: Headers
): string | null {
  if (!rawOrigin) {
    return null;
  }

  const normalizedOrigin = normalizeOrigin(rawOrigin);
  if (!normalizedOrigin) {
    return null;
  }

  const allowedOrigins = getAllowedOrigins(requestHeaders);
  if (allowedOrigins.has(normalizedOrigin)) {
    return normalizedOrigin;
  }

  if (
    process.env.NODE_ENV !== "production" &&
    LOCALHOST_ORIGIN_PATTERN.test(normalizedOrigin)
  ) {
    return normalizedOrigin;
  }

  return null;
}

export function buildCorsHeaders(
  allowedOrigin: string | null,
  options?: { isPreflight?: boolean }
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": CORS_ALLOWED_METHODS,
    "Access-Control-Allow-Headers": CORS_ALLOWED_HEADERS,
    Vary: options?.isPreflight
      ? "Origin, Access-Control-Request-Method, Access-Control-Request-Headers"
      : "Origin",
  };

  if (allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }

  if (options?.isPreflight) {
    headers["Access-Control-Max-Age"] = "86400";
  }

  return headers;
}
