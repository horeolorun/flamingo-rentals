import { NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ checkoutReference: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Sign in to view checkout status." },
        { status: 401 }
      );
    }

    const { checkoutReference } = await context.params;

    const session = await db.checkoutSession.findUnique({
      where: { checkoutReference },
    });

    if (!session) {
      return NextResponse.json(
        { message: "Checkout not found." },
        { status: 404 }
      );
    }

    if (session.userId !== currentUser.id) {
      return NextResponse.json(
        { message: "Not authorised." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      data: {
        checkoutReference: session.checkoutReference,
        status: session.status,
        expiresAt: session.expiresAt,
        paymentUrl: session.paymentUrl,
        paidAt: session.paidAt,
      },
    });
  } catch (error) {
    console.error("Checkout status GET error:", error);
    return NextResponse.json(
      { message: "Could not load checkout status." },
      { status: 500 }
    );
  }
}
