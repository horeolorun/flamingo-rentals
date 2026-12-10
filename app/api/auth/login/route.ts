import { compare } from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getAppCookieOptions } from "@/app/lib/cookies";
import { db } from "@/app/lib/db";
import { mergeGuestCartToUser } from "@/app/lib/booking";
import {
  createSessionRecord,
  hashSessionToken,
  SESSION_COOKIE_NAME,
} from "@/app/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    let rawBody: unknown;

    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body.",
        },
        { status: 400 }
      );
    }

    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    const body = rawBody as Record<string, unknown>;

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const password = typeof body.password === "string" ? body.password : "";

    const isMobileClient = body.client === "mobile";

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required.",
        },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    if (user.status === "PENDING_VERIFICATION") {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify your email before signing in.",
        },
        { status: 403 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        {
          success: false,
          message: "This account has been suspended.",
        },
        { status: 403 }
      );
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          message: "Password login has not been set up for this account.",
        },
        { status: 400 }
      );
    }

    const passwordMatches = await compare(password, user.passwordHash);

    if (!passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password.",
        },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();

    /*
      Remove the session currently being
      used by this browser before creating
      the new one (for browser cookie clients).
    */
    if (!isMobileClient) {
      const oldToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

      if (oldToken) {
        const oldTokenHash = hashSessionToken(oldToken);

        await db.session.deleteMany({
          where: {
            tokenHash: oldTokenHash,
          },
        });
      }
    }

    /*
      Create a completely new 30-day session for
      the account that just signed in.
    */
    const { token, expiresAt } = await createSessionRecord(user.id);

    if (isMobileClient) {
      return NextResponse.json({
        success: true,
        message: "Signed in successfully.",
        sessionToken: token,
        expiresAt: expiresAt.toISOString(),
        user: {
          id: user.id,
          fullName: user.fullName,
          name: user.fullName,
          email: user.email,
          role: user.role,
        },
      });
    }

    /*
      Replace the browser cookie.
    */
    const cookieOptions = await getAppCookieOptions(request);

    cookieStore.set(SESSION_COOKIE_NAME, token, {
      ...cookieOptions,
      expires: expiresAt,
    });

    if (user.role === "CUSTOMER") {
      await mergeGuestCartToUser(user.id);
    }

    return NextResponse.json({
      success: true,
      message: "Signed in successfully.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not sign in.",
      },
      { status: 500 }
    );
  }
}