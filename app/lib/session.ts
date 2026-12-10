import { createHash, randomBytes } from "crypto";
import { cookies, headers } from "next/headers";

import {
  getAppCookieOptions,
  getExpiredCookieOptions,
} from "./cookies";
import { db } from "./db";

export const SESSION_COOKIE_NAME = "flamingo_session";

export const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function extractBearerToken(
  authorizationHeader: string | null | undefined
): string | null {
  if (typeof authorizationHeader !== "string") {
    return null;
  }

  const trimmed = authorizationHeader.trim();
  const match = /^Bearer\s+(\S+)$/i.exec(trimmed);

  if (!match) {
    return null;
  }

  const token = match[1];
  if (!token || token.length > 512) {
    return null;
  }

  return token;
}

export async function getSessionTokenFromRequest(
  request?: Request
): Promise<{ token: string; source: "bearer" | "cookie" } | null> {
  const headerStore = request ? request.headers : await headers();
  const authHeader = headerStore.get("authorization");

  if (typeof authHeader === "string" && /^Bearer\b/i.test(authHeader.trim())) {
    const bearerToken = extractBearerToken(authHeader);
    return bearerToken ? { token: bearerToken, source: "bearer" } : null;
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!cookieToken || cookieToken.length > 512) {
    return null;
  }

  return { token: cookieToken, source: "cookie" };
}

export async function createSessionRecord(userId: string) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  return {
    token,
    expiresAt,
  };
}

export async function createSession(userId: string, request?: Request) {
  const { token, expiresAt } = await createSessionRecord(userId);

  const cookieStore = await cookies();
  const cookieOptions = await getAppCookieOptions(request);

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    ...cookieOptions,
    expires: expiresAt,
  });

  return {
    token,
    expiresAt,
  };
}

export async function validateSessionToken(token: string) {
  if (!token || token.length > 512) {
    return null;
  }

  const tokenHash = hashSessionToken(token);

  const session = await db.session.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: {
        include: {
          vendorProfile: true,
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() < Date.now()) {
    await db.session.deleteMany({
      where: {
        id: session.id,
      },
    });

    return null;
  }

  return session.user;
}

export async function getCurrentUser(request?: Request) {
  const resolved = await getSessionTokenFromRequest(request);

  if (!resolved) {
    return null;
  }

  return validateSessionToken(resolved.token);
}

export async function deleteCurrentSession(request?: Request) {
  const resolved = await getSessionTokenFromRequest(request);
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (resolved) {
    await db.session.deleteMany({
      where: {
        tokenHash: hashSessionToken(resolved.token),
      },
    });
  }

  if (cookieToken) {
    if (!resolved || resolved.token !== cookieToken) {
      await db.session.deleteMany({
        where: {
          tokenHash: hashSessionToken(cookieToken),
        },
      });
    }

    const expiredOptions = await getExpiredCookieOptions(request);
    cookieStore.set(SESSION_COOKIE_NAME, "", expiredOptions);
  }
}