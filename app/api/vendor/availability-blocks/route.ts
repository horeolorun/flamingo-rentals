import { NextRequest, NextResponse } from "next/server";

import { db } from "@/app/lib/db";
import { getCurrentUser } from "@/app/lib/session";

// Convert a YYYY-MM-DD date into a UTC date.
function parseDateOnly(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

// Check that the current user is a vendor.
async function getVendor() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      ),
      vendorProfileId: null,
    };
  }

  if (user.role !== "VENDOR" || !user.vendorProfile) {
    return {
      error: NextResponse.json(
        { success: false, message: "Vendor access required." },
        { status: 403 }
      ),
      vendorProfileId: null,
    };
  }

  return {
    error: null,
    vendorProfileId: user.vendorProfile.id,
  };
}

// GET: Retrieve the vendor's availability blocks.
export async function GET() {
  try {
    const { error, vendorProfileId } = await getVendor();

    if (error) {
      return error;
    }

    if (!vendorProfileId) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 403 }
      );
    }

    const blocks = await db.vendorAvailabilityBlock.findMany({
      where: {
        vendorProfileId,
      },
      orderBy: {
        startDate: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      blocks,
    });
  } catch (error) {
    console.error("GET availability blocks error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve availability dates.",
      },
      { status: 500 }
    );
  }
}

// POST: Add a new unavailable date range.
export async function POST(request: NextRequest) {
  try {
    const { error, vendorProfileId } = await getVendor();

    if (error) {
      return error;
    }

    if (!vendorProfileId) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      startDate?: unknown;
      endDate?: unknown;
      reason?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const startDate = parseDateOnly(body.startDate);
    const endDate = parseDateOnly(body.endDate);

    if (!startDate || !endDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid start and end dates.",
        },
        { status: 400 }
      );
    }

    if (endDate < startDate) {
      return NextResponse.json(
        {
          success: false,
          message: "The end date cannot be before the start date.",
        },
        { status: 400 }
      );
    }

    let reason: string | null = null;

    if (body.reason !== undefined && body.reason !== null) {
      if (typeof body.reason !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: "The reason must be text.",
          },
          { status: 400 }
        );
      }

      reason = body.reason.trim();

      if (reason.length > 500) {
        return NextResponse.json(
          {
            success: false,
            message: "The reason cannot exceed 500 characters.",
          },
          { status: 400 }
        );
      }

      if (!reason) {
        reason = null;
      }
    }

    // Do not let a manual block conflict with an existing booking block.
    // Date ranges are inclusive, so touching dates count as an overlap.
    const overlappingBookingBlock =
      await db.vendorAvailabilityBlock.findFirst({
        where: {
          vendorProfileId,
          source: "BOOKING",
          startDate: {
            lte: endDate,
          },
          endDate: {
            gte: startDate,
          },
        },
        select: {
          id: true,
        },
      });

    if (overlappingBookingBlock) {
      return NextResponse.json(
        {
          success: false,
          message:
            "These dates overlap an existing booking and cannot be blocked.",
        },
        { status: 409 }
      );
    }

    const block = await db.vendorAvailabilityBlock.create({
      data: {
        vendorProfileId,
        startDate,
        endDate,
        reason,
        source: "MANUAL",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Unavailable dates added successfully.",
        block,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST availability block error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to add unavailable dates.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Remove a manually created availability block.
export async function DELETE(request: NextRequest) {
  try {
    const { error, vendorProfileId } = await getVendor();

    if (error) {
      return error;
    }

    if (!vendorProfileId) {
      return NextResponse.json(
        { success: false, message: "Vendor profile not found." },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      blockId?: unknown;
    } | null;

    if (
      !body ||
      typeof body.blockId !== "string" ||
      !body.blockId.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid availability block ID is required.",
        },
        { status: 400 }
      );
    }

    const result = await db.vendorAvailabilityBlock.deleteMany({
      where: {
        id: body.blockId,
        vendorProfileId,
        source: "MANUAL",
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Availability block not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Unavailable dates removed successfully.",
    });
  } catch (error) {
    console.error("DELETE availability block error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to remove unavailable dates.",
      },
      { status: 500 }
    );
  }
}