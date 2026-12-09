import { NextResponse } from "next/server";

import {
  isValidMarketplaceState,
  normalizeNigerianState,
} from "@/app/data/nigerianStates";
import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";

export const runtime = "nodejs";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be signed in.",
        },
        { status: 401 }
      );
    }

    if (currentUser.role !== "CUSTOMER") {
      return NextResponse.json(
        {
          success: false,
          message: "Customer access required.",
        },
        { status: 403 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: currentUser.id },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer profile not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        state: normalizeNigerianState(user.state) || null,
        city: user.city ?? null,
      },
    });
  } catch (error) {
    console.error("Customer profile GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not load customer profile.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "You must be signed in.",
        },
        { status: 401 }
      );
    }

    if (currentUser.role !== "CUSTOMER") {
      return NextResponse.json(
        {
          success: false,
          message: "Customer access required.",
        },
        { status: 403 }
      );
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const requestBody = body as Record<string, unknown>;
    const rawState = String(requestBody.state ?? "").trim();
    const cleanCity = String(requestBody.city ?? "").trim();

    if (!rawState) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select your state.",
        },
        { status: 400 }
      );
    }

    if (!isValidMarketplaceState(rawState)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid Nigerian state.",
        },
        { status: 400 }
      );
    }

    if (cleanCity.length > 80) {
      return NextResponse.json(
        {
          success: false,
          message: "City / town name is too long.",
        },
        { status: 400 }
      );
    }

    const normalizedState = normalizeNigerianState(rawState);

    const updatedUser = await db.user.update({
      where: { id: currentUser.id },
      data: {
        state: normalizedState,
        city: cleanCity || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Your location has been updated successfully.",
      data: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        state: updatedUser.state,
        city: updatedUser.city,
      },
    });
  } catch (error) {
    console.error("Customer profile PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not update your location.",
      },
      { status: 500 }
    );
  }
}
