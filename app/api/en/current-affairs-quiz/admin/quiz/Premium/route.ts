import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type Option = { text?: string; image?: string };
type EnglishQuestion = {
  questionText: string;
  questionImage: string | null;
  options: Option[];
  solution: string;
  tag: string[];
};

type QuestionBody = {
  quesId?: string;
  parentId?: number;
  english?: EnglishQuestion;
  hindi?: EnglishQuestion | null;
  questionText?: string;
  questionImage?: string;
  options?: Option[];
  solution?: string;
  solutionText?: string;
  tag?: string[];
  correctOption?: number;
  marksPositive?: number;
  marksNegative?: number;
  level?: "EASY" | "MEDIUM" | "HARD";
};

const asJson = (value: EnglishQuestion) =>
  value as unknown as Prisma.InputJsonValue;

// The old premium form sends flat fields. Store them in the schema's `english` JSON field.
function getEnglish(body: QuestionBody): EnglishQuestion | null {
  if (body.english) return body.english;
  if (!Array.isArray(body.options) || typeof body.solution !== "string") return null;

  return {
    questionText: body.questionText ?? "",
    questionImage: body.questionImage ?? null,
    options: body.options,
    solution: body.solution,
    tag: Array.isArray(body.tag) ? body.tag : [],
  };
}

// Keep the existing premium form and list working when they read data back.
function toFormShape(quiz: {
  english: Prisma.JsonValue;
  hindi: Prisma.JsonValue | null;
  id: string;
  currentAffairsQuizManagerId: number;
  correctOption: number;
  marksPositive: unknown;
  marksNegative: unknown;
  level: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const english = quiz.english as unknown as Partial<EnglishQuestion>;
  return {
    ...quiz,
    questionText: english.questionText ?? "",
    questionImage: english.questionImage ?? "",
    options: Array.isArray(english.options) ? english.options : [],
    solution: english.solution ?? "",
    solutionText: english.solution ?? "",
    tag: Array.isArray(english.tag) ? english.tag : [],
  };
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const { searchParams } = new URL(req.url);
    const quesId = searchParams.get("quesId");

    if (quesId) {
      const quiz = await db.currentAffairsQuizPremium.findUnique({ where: { id: quesId } });
      if (!quiz) return NextResponse.json({ error: "Premium quiz not found" }, { status: 404 });
      return NextResponse.json(toFormShape(quiz));
    }

    const currentAffairsQuizManagerId = Number(searchParams.get("parentId"));
    if (!Number.isInteger(currentAffairsQuizManagerId) || currentAffairsQuizManagerId <= 0) {
      return NextResponse.json({ error: "Valid parentId is required" }, { status: 400 });
    }

    const quizzes = await db.currentAffairsQuizPremium.findMany({
      where: { currentAffairsQuizManagerId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(quizzes.map(toFormShape));
  } catch (error) {
    console.error("GET premium current-affairs quiz error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionBody;
    const currentAffairsQuizManagerId = Number(body.parentId);
    const english = getEnglish(body);

    if (
      !Number.isInteger(currentAffairsQuizManagerId) || currentAffairsQuizManagerId <= 0 || !english ||
      typeof body.correctOption !== "number" || typeof body.marksPositive !== "number" ||
      typeof body.marksNegative !== "number" || !body.level
    ) {
      return NextResponse.json({ error: "Missing or invalid required fields" }, { status: 400 });
    }

    const quiz = await db.currentAffairsQuizPremium.create({
      data: {
        currentAffairsQuizManagerId,
        english: asJson(english),
        hindi: body.hindi ? asJson(body.hindi) : Prisma.JsonNull,
        correctOption: body.correctOption,
        marksPositive: body.marksPositive,
        marksNegative: body.marksNegative,
        level: body.level,
      },
    });
    return NextResponse.json({ success: true, quiz: toFormShape(quiz) }, { status: 201 });
  } catch (error) {
    console.error("POST premium current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to create premium quiz" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionBody;
    if (!body.quesId) return NextResponse.json({ error: "quesId is required" }, { status: 400 });

    const english = getEnglish(body);
    if (!english) return NextResponse.json({ error: "Question content is required" }, { status: 400 });

    const quiz = await db.currentAffairsQuizPremium.update({
      where: { id: body.quesId },
      data: {
        english: asJson(english),
        hindi: body.hindi ? asJson(body.hindi) : Prisma.JsonNull,
        ...(typeof body.correctOption === "number" ? { correctOption: body.correctOption } : {}),
        ...(typeof body.marksPositive === "number" ? { marksPositive: body.marksPositive } : {}),
        ...(typeof body.marksNegative === "number" ? { marksNegative: body.marksNegative } : {}),
        ...(body.level ? { level: body.level } : {}),
      },
    });
    return NextResponse.json({ success: true, quiz: toFormShape(quiz) });
  } catch (error) {
    console.error("PATCH premium current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to update premium quiz" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const quesId = new URL(req.url).searchParams.get("quesId");
    if (!quesId) return NextResponse.json({ error: "quesId is required" }, { status: 400 });

    await db.currentAffairsQuizPremium.delete({ where: { id: quesId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE premium current-affairs quiz error:", error);
    return NextResponse.json({ error: "Failed to delete premium quiz" }, { status: 500 });
  }
}
