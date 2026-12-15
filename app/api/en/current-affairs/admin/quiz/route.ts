import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminCheck";
import db from "@/lib/db";

type Option = { id: number; text: string; image: string | null };
type QuestionContent = {
  questionText: string;
  questionImage: string | null;
  options: Option[];
  solution: string;
};
type QuestionBody = {
  quesId?: string;
  parentId?: number;
  english?: QuestionContent;
  hindi?: QuestionContent | null;
  correctOption?: number;
  marksPositive?: number;
  marksNegative?: number;
  level?: "EASY" | "MEDIUM" | "HARD";
};

const asJson = (value: QuestionContent) =>
  value as unknown as Prisma.InputJsonValue;

const isValidContent = (content: QuestionContent | undefined): content is QuestionContent =>
  Boolean(
    content &&
      typeof content.questionText === "string" &&
      typeof content.solution === "string" &&
      Array.isArray(content.options),
  );

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const quesId = searchParams.get("quesId");

    if (quesId) {
      const quiz = await db.currentAffairsQuiz.findUnique({ where: { id: quesId } });
      if (!quiz) return NextResponse.json({ error: "Current-affairs quiz not found" }, { status: 404 });
      return NextResponse.json(quiz);
    }

    const currentAffairsId = Number(searchParams.get("parentId"));
    if (!Number.isInteger(currentAffairsId) || currentAffairsId <= 0) {
      return NextResponse.json({ error: "Valid parentId is required" }, { status: 400 });
    }

    const quizzes = await db.currentAffairsQuiz.findMany({
      where: { currentAffairsId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(quizzes);
  } catch (error) {
    console.error("GET current-affairs quiz error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = (await req.json()) as QuestionBody;
    const currentAffairsId = Number(body.parentId);

    if (
      !Number.isInteger(currentAffairsId) || currentAffairsId <= 0 ||
      !isValidContent(body.english) || typeof body.correctOption !== "number" ||
      typeof body.marksPositive !== "number" || typeof body.marksNegative !== "number" ||
      !body.level
    ) {
      return NextResponse.json({ error: "Missing or invalid required fields" }, { status: 400 });
    }

    const quiz = await db.currentAffairsQuiz.create({
      data: {
        currentAffairsId,
        english: asJson(body.english),
        hindi: body.hindi && isValidContent(body.hindi) ? asJson(body.hindi) : Prisma.JsonNull,
        correctOption: body.correctOption,
        marksPositive: body.marksPositive,
        marksNegative: body.marksNegative,
        level: body.level,
      },
    });
    return NextResponse.json({ success: true, quiz }, { status: 201 });
  } catch (error) {
    console.error("POST current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to create current-affairs quiz" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = (await req.json()) as QuestionBody;
    if (!body.quesId || !isValidContent(body.english)) {
      return NextResponse.json({ error: "Question id and English content are required" }, { status: 400 });
    }

    const quiz = await db.currentAffairsQuiz.update({
      where: { id: body.quesId },
      data: {
        english: asJson(body.english),
        ...(body.hindi === undefined
          ? {}
          : { hindi: body.hindi && isValidContent(body.hindi) ? asJson(body.hindi) : Prisma.JsonNull }),
        ...(typeof body.correctOption === "number" ? { correctOption: body.correctOption } : {}),
        ...(typeof body.marksPositive === "number" ? { marksPositive: body.marksPositive } : {}),
        ...(typeof body.marksNegative === "number" ? { marksNegative: body.marksNegative } : {}),
        ...(body.level ? { level: body.level } : {}),
      },
    });
    return NextResponse.json({ success: true, quiz });
  } catch (error) {
    console.error("PATCH current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to update current-affairs quiz" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const quesId = new URL(req.url).searchParams.get("quesId");
    if (!quesId) return NextResponse.json({ error: "quesId is required" }, { status: 400 });

    await db.currentAffairsQuiz.delete({ where: { id: quesId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to delete current-affairs quiz" }, { status: 500 });
  }
}
