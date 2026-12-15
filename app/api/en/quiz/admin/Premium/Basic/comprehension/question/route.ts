import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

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

// POST /api/en/comprehension/admin/questions
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();

    const passageId = Number(body.passageId);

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

    // -----------------------------
    // Validation
    // -----------------------------

    if (
      !Number.isInteger(passageId) ||
      passageId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid passageId" },
        { status: 400 }
      );
    }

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

    // -----------------------------
    // Check passage
    // -----------------------------

    const passage =
      await db.comprehensionPassagePremium.findUnique({
        where: {
          id: passageId,
        },
        select: {
          id: true,
        },
      });

    if (!passage) {
      return NextResponse.json(
        { message: "Passage not found" },
        { status: 404 }
      );
    }

    // -----------------------------
    // Create question
    // -----------------------------

    const question =
      await db.comprehensionQuestionPremium.create({
        data: {
          passageId,
          questionText,
          options: body.options,
          solution,
          correctOption,
          marksPositive,
          marksNegative,
          level,
        },
      });

    return NextResponse.json(
      {
        message:
          "Comprehension question created successfully",
        question,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "CREATE COMPREHENSION QUESTION ERROR:",
      error
    );

    return NextResponse.json(
      {
        message: "Failed to create question",
      },
      { status: 500 }
    );
  }
}

// GET /api/en/comprehension/admin/questions?passageId=10
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(req.url);

    const passageId = Number(
      searchParams.get("passageId")
    );

    if (
      !Number.isInteger(passageId) ||
      passageId <= 0
    ) {
      return NextResponse.json(
        { message: "Valid passageId is required" },
        { status: 400 }
      );
    }

    const passage =
      await db.comprehensionPassagePremium.findUnique({
        where: {
          id: passageId,
        },
        select: {
          id: true,
        },
      });

    if (!passage) {
      return NextResponse.json(
        { message: "Passage not found" },
        { status: 404 }
      );
    }

    const questions =
      await db.comprehensionQuestionPremium.findMany({
        where: {
          passageId,
        },
        orderBy: {
          createdAt: "asc",
        },
      });

    return NextResponse.json({
      questions,
    });
  } catch (error) {
    console.error(
      "GET COMPREHENSION QUESTIONS ERROR:",
      error
    );

    return NextResponse.json(
      {
        message: "Failed to fetch questions",
      },
      { status: 500 }
    );
  }
}