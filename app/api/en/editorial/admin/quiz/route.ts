import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type Option = {
  id?: number;
  text?: string;
  image?: string | null;
};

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

const isValidParentId = (value: number) =>
  Number.isInteger(value) && value > 0;

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const { searchParams } = new URL(req.url);
    const quesId = searchParams.get("quesId");

    if (quesId) {
      const quiz = await db.editorialQuiz.findUnique({ where: { id: quesId } });
      if (!quiz) return NextResponse.json({ error: "Question not found" }, { status: 404 });
      return NextResponse.json(quiz);
    }

    const editorialId = Number(searchParams.get("parentId"));
    if (!isValidParentId(editorialId)) {
      return NextResponse.json({ error: "Valid parentId is required" }, { status: 400 });
    }

    const questions = await db.editorialQuiz.findMany({
      where: { editorialId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("GET editorial quiz error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionBody;
    const editorialId = Number(body.parentId);

    if (
      !isValidParentId(editorialId) ||
      !body.english ||
      typeof body.correctOption !== "number" ||
      typeof body.marksPositive !== "number" ||
      typeof body.marksNegative !== "number" ||
      !body.level
    ) {
      return NextResponse.json({ error: "Missing or invalid required fields" }, { status: 400 });
    }

    const quiz = await db.editorialQuiz.create({
      data: {
        editorialId,
        english: asJson(body.english),
        hindi: body.hindi ? asJson(body.hindi) : Prisma.JsonNull,
        correctOption: body.correctOption,
        marksPositive: body.marksPositive,
        marksNegative: body.marksNegative,
        level: body.level,
      },
    });

    return NextResponse.json({ success: true, quiz }, { status: 201 });
  } catch (error) {
    console.error("POST editorial quiz error:", error);
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = (await req.json()) as QuestionBody;
    if (!body.quesId || !body.english) {
      return NextResponse.json({ error: "quesId and question content are required" }, { status: 400 });
    }

    const quiz = await db.editorialQuiz.update({
      where: { id: body.quesId },
      data: {
        english: asJson(body.english),
        hindi: body.hindi ? asJson(body.hindi) : Prisma.JsonNull,
        ...(typeof body.correctOption === "number" ? { correctOption: body.correctOption } : {}),
        ...(typeof body.marksPositive === "number" ? { marksPositive: body.marksPositive } : {}),
        ...(typeof body.marksNegative === "number" ? { marksNegative: body.marksNegative } : {}),
        ...(body.level ? { level: body.level } : {}),
      },
    });

    return NextResponse.json({ success: true, quiz });
  } catch (error) {
    console.error("PATCH editorial quiz error:", error);
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const quesId = new URL(req.url).searchParams.get("quesId");
    if (!quesId) return NextResponse.json({ error: "quesId is required" }, { status: 400 });

    await db.editorialQuiz.delete({ where: { id: quesId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE editorial quiz error:", error);
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 });
  }
}
