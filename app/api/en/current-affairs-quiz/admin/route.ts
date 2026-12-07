
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type QuestionContent = {
  questionText: string;
  questionImage: string | null;
  options: { id: number; text: string; image: string | null }[];
  solution: string;
};

type QuestionPayload = {
  quesId?: string;
  parentId?: number;
  english?: QuestionContent;
  hindi?: QuestionContent | null;
  questionText?: string;
  options?: { text?: string }[];
  solutionText?: string;
  correctOption?: number;
  marksPositive?: number;
  marksNegative?: number;
  level?: "EASY" | "MEDIUM" | "HARD";
};

// Supports the reusable question form and the older flat question payload.
function getEnglishContent(body: QuestionPayload): QuestionContent | null {
  if (body.english) return body.english;

  if (!body.questionText || !Array.isArray(body.options) || !body.solutionText) {
    return null;
  }

  return {
    questionText: body.questionText,
    questionImage: null,
    options: body.options.map((option: { text?: string }, index: number) => ({
      id: index + 1,
      text: option.text ?? "",
      image: null,
    })),
    solution: body.solutionText,
  };
}

function asJson(value: QuestionContent): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

// GET: Fetch questions for a current-affairs post or one question by ID.
export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const url = new URL(req.url);
    const quesId = url.searchParams.get("quesId");
    const parentId = url.searchParams.get("parentId");

    if (quesId) {
      const question = await db.currentAffairsQuiz.findUnique({
        where: { id: quesId },
      });

      if (!question) {
        return NextResponse.json(
          { error: "Question not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(question);
    }

    const currentAffairsId = Number(parentId);

    if (!Number.isInteger(currentAffairsId) || currentAffairsId <= 0) {
      return NextResponse.json(
        { error: "parentId is required" },
        { status: 400 }
      );
    }

    const questions = await db.currentAffairsQuiz.findMany({
      where: { currentAffairsId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("GET current-affairs quiz error:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH: Update a current-affairs quiz question by ID
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionPayload;
    const { quesId, parentId, hindi, correctOption, marksPositive, marksNegative, level } = body;

    if (!quesId) {
      return NextResponse.json(
        { error: "Missing question ID" },
        { status: 400 }
      );
    }

    const questionContent = getEnglishContent(body);
    if (!questionContent) {
      return NextResponse.json(
        { error: "English question content is required" },
        { status: 400 }
      );
    }

    const updated = await db.currentAffairsQuiz.update({
      where: { id: quesId },
      data: {
        english: asJson(questionContent),
        hindi: hindi ? asJson(hindi) : Prisma.JsonNull,
        correctOption,
        marksPositive,
        marksNegative,
        level,
        ...(parentId ? { currentAffairsId: Number(parentId) } : {}),
      },
    });

    return NextResponse.json({ success: true, question: updated });
  } catch (error) {
    console.error("PATCH current-affairs quiz error:", error);

    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    );
  }
}

// POST: Create a new quiz post
export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionPayload;

    const { parentId, hindi, correctOption, marksPositive, marksNegative, level } = body;
    const english = getEnglishContent(body);

    const affairId = Number(parentId);

    if (!english) {
      return NextResponse.json(
        { error: "English question content is required" },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(affairId) ||
      typeof correctOption !== "number" ||
      !Number.isInteger(correctOption) ||
      typeof marksPositive !== "number" ||
      typeof marksNegative !== "number" ||
      !level
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const question = await db.currentAffairsQuiz.create({
      data: {
        currentAffairsId: affairId,
        english: asJson(english),
        hindi: hindi ? asJson(hindi) : Prisma.JsonNull,
        correctOption,
        marksPositive,
        marksNegative,
        level,
      },
    });

    return NextResponse.json(
      { success: true, question },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST current-affairs quiz error:", error);

    return NextResponse.json(
      { error: "Failed to create quiz question" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a current-affairs quiz question by ID
export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const url = new URL(req.url);
    const quesId = url.searchParams.get("quesId");

    if (!quesId) {
      return NextResponse.json(
        { error: "Missing question ID" },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const question = await tx.currentAffairsQuiz.findUnique({
        where: { id: quesId },
      });

      if (!question) {
        return null;
      }

      return tx.currentAffairsQuiz.delete({
        where: { id: quesId },
      });
    });

    if (!result) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, question: result });
  } catch (error) {
    console.error("DELETE current-affairs quiz error:", error);

    return NextResponse.json(
      { error: "Failed to delete quiz question" },
      { status: 500 }
    );
  }
}
