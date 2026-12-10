import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getExpiredCookieOptions } from "@/app/lib/cookies";
import { db } from "@/app/lib/db";
import {
  getSessionTokenFromRequest,
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "@/app/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const resolved = await getSessionTokenFromRequest(request);

    if (resolved) {
      await db.session.deleteMany({
        where: {
          tokenHash: hashSessionToken(resolved.token),
        },
      });
    }

    const cookieStore = await cookies();
    const cookieToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (cookieToken && (!resolved || resolved.token !== cookieToken)) {
      await db.session.deleteMany({
        where: {
          tokenHash: hashSessionToken(cookieToken),
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Signed out successfully.",
    });

    if (cookieToken || resolved?.source !== "bearer") {
      const expiredOptions = await getExpiredCookieOptions(request);

      response.cookies.set(SESSION_COOKIE_NAME, "", expiredOptions);
    }

    return response;
  } catch (error) {
    console.error("Logout error:", error);

    /*
      Even if deleting the database
      session fails, expire the browser
      cookie when applicable.
    */
    const response = NextResponse.json({
      success: true,
    });

    const expiredOptions = await getExpiredCookieOptions(request);

    response.cookies.set(SESSION_COOKIE_NAME, "", expiredOptions);

    return response;
  }
}