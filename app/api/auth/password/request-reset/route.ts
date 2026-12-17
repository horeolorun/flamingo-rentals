
import { randomInt } from "crypto";

import { NextResponse } from "next/server";
import { db } from "@/app/lib/db";
import { hashOtp } from "@/app/lib/otp";

export const runtime = "nodejs";

const OTP_EXPIRY_MINUTES = 10;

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
          message: "Email address is required.",
        },
        { status: 400 }
      );
    }

    const body = rawBody as Record<string, unknown>;

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email address is required.",
        },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { email },
    });

    // Do not reveal whether an account exists.
    if (!user || user.status === "SUSPENDED") {
      return NextResponse.json({
        success: true,
        message:
          "If an account exists for that email, a reset code has been generated.",
      });
    }

    const code = randomInt(100000, 1000000).toString();
    const codeHash = hashOtp(code);

    const expiresAt = new Date(
      Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
    );

    await db.verificationCode.deleteMany({
      where: {
        userId: user.id,
        channel: "EMAIL",
        purpose: "PASSWORD_RESET",
        usedAt: null,
      },
    });

    await db.verificationCode.create({
      data: {
        userId: user.id,
        codeHash,
        channel: "EMAIL",
        purpose: "PASSWORD_RESET",
        destination: email,
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Password reset code generated.",
      testOtp: code,
    });
  } catch (error) {
    console.error("Password reset request error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unknown server error";

    return NextResponse.json(
      {
        success: false,
        message:
          process.env.NODE_ENV === "development"
            ? message
            : "Could not process the password reset request.",
      },
      { status: 500 }
    );
  }
}
