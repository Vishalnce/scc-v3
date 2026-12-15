import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

// GET /api/en/comprehension/admin/passages/:id
export async function GET(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const passageId = Number(id);

    if (
      !Number.isInteger(passageId) ||
      passageId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid passage id" },
        { status: 400 }
      );
    }

    const passage =
      await db.comprehensionPassagePremium.findUnique({
        where: {
          id: passageId,
        },
        include: {
          questions: {
            orderBy: {
              createdAt: "asc",
            },
          },
        },
      });

    if (!passage) {
      return NextResponse.json(
        { message: "Passage not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      passage,
    });
  } catch (error) {
    console.error(
      "GET PASSAGE ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to fetch passage" },
      { status: 500 }
    );
  }
}

// PATCH /api/en/comprehension/admin/passages/:id
export async function PATCH(
  req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const passageId = Number(id);

    if (
      !Number.isInteger(passageId) ||
      passageId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid passage id" },
        { status: 400 }
      );
    }

    const body = await req.json();

    const passageText =
      typeof body.passageText === "string"
        ? body.passageText.trim()
        : "";

    if (!passageText) {
      return NextResponse.json(
        { message: "Passage text is required" },
        { status: 400 }
      );
    }

    if (passageText.length > 50000) {
      return NextResponse.json(
        { message: "Passage text is too long" },
        { status: 400 }
      );
    }

    const existing =
      await db.comprehensionPassagePremium.findUnique({
        where: {
          id: passageId,
        },
        select: {
          id: true,
        },
      });

    if (!existing) {
      return NextResponse.json(
        { message: "Passage not found" },
        { status: 404 }
      );
    }

    const passage =
      await db.comprehensionPassagePremium.update({
        where: {
          id: passageId,
        },
        data: {
          passageText,
        },
      });

    return NextResponse.json({
      message: "Passage updated successfully",
      passage,
    });
  } catch (error) {
    console.error(
      "UPDATE PASSAGE ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to update passage" },
      { status: 500 }
    );
  }
}

// DELETE /api/en/comprehension/admin/passages/:id
export async function DELETE(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const passageId = Number(id);

    if (
      !Number.isInteger(passageId) ||
      passageId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid passage id" },
        { status: 400 }
      );
    }

    const existing =
      await db.comprehensionPassagePremium.findUnique({
        where: {
          id: passageId,
        },
        select: {
          id: true,
        },
      });

    if (!existing) {
      return NextResponse.json(
        { message: "Passage not found" },
        { status: 404 }
      );
    }

    await db.comprehensionPassagePremium.delete({
      where: {
        id: passageId,
      },
    });

    return NextResponse.json({
      message:
        "Passage and its questions deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE PASSAGE ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to delete passage" },
      { status: 500 }
    );
  }
}