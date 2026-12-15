import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

function validateOptions(options: unknown) {
  if (!Array.isArray(options)) {
    return false;
  }

  if (options.length !== 4) {
    return false;
  }

  return options.every((option) => {
    if (!option || typeof option !== "object") {
      return false;
    }

    const item = option as {
      text?: unknown;
      label?: unknown;
    };

    return typeof item.text === "string" || typeof item.label === "string";
  });
}

// GET
export async function GET(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const question =
      await db.comprehensionQuestionPremium.findUnique({
        where: {
          id,
        },
      });

    if (!question) {
      return NextResponse.json(
        { message: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      question,
    });
  } catch (error) {
    console.error(
      "GET COMPREHENSION QUESTION ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to fetch question" },
      { status: 500 }
    );
  }
}

// PATCH
export async function PATCH(
  req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const existing =
      await db.comprehensionQuestionPremium.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      return NextResponse.json(
        { message: "Question not found" },
        { status: 404 }
      );
    }

    const body = await req.json();

    const questionText =
      typeof body.questionText === "string"
        ? body.questionText.trim()
        : "";

    const solution =
      typeof body.solution === "string"
        ? body.solution.trim()
        : "";

    const correctOption = Number(
      body.correctOption
    );

    const marksPositive = Number(
      body.marksPositive
    );

    const marksNegative = Number(
      body.marksNegative
    );

    const level =
      typeof body.level === "string"
        ? body.level.trim()
        : "";

    if (!questionText) {
      return NextResponse.json(
        { message: "Question text is required" },
        { status: 400 }
      );
    }

    if (!validateOptions(body.options)) {
      return NextResponse.json(
        {
          message:
            "Exactly 4 valid options are required",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(correctOption) ||
      correctOption < 0 ||
      correctOption > 3
    ) {
      return NextResponse.json(
        {
          message:
            "correctOption must be between 0 and 3",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(marksPositive) ||
      marksPositive < 0
    ) {
      return NextResponse.json(
        { message: "Invalid positive marks" },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(marksNegative) ||
      marksNegative < 0
    ) {
      return NextResponse.json(
        { message: "Invalid negative marks" },
        { status: 400 }
      );
    }

    if (!level) {
      return NextResponse.json(
        { message: "Level is required" },
        { status: 400 }
      );
    }

    const question =
      await db.comprehensionQuestionPremium.update({
        where: {
          id,
        },
        data: {
          questionText,
          options: body.options,
          solution,
          correctOption,
          marksPositive,
          marksNegative,
          level,
        },
      });

    return NextResponse.json({
      message: "Question updated successfully",
      question,
    });
  } catch (error) {
    console.error(
      "UPDATE COMPREHENSION QUESTION ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to update question" },
      { status: 500 }
    );
  }
}

// DELETE
export async function DELETE(
  _req: NextRequest,
  { params }: Context
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const existing =
      await db.comprehensionQuestionPremium.findUnique({
        where: {
          id,
        },
        select: {
          id: true,
        },
      });

    if (!existing) {
      return NextResponse.json(
        { message: "Question not found" },
        { status: 404 }
      );
    }

    await db.comprehensionQuestionPremium.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      message: "Question deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE COMPREHENSION QUESTION ERROR:",
      error
    );

    return NextResponse.json(
      { message: "Failed to delete question" },
      { status: 500 }
    );
  }
}