import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import  db  from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

/**
 * Keep request payloads separate from Prisma's create/update input.  The
 * editor previously called the basic limit `timeLimitForPre`; accept that
 * legacy name as an alias, but never forward unknown request properties to
 * Prisma.
 */
function getQuizData(body: Record<string, unknown>): Prisma.QuizUncheckedCreateInput {
  const timeLimit = body.timeLimit ?? body.timeLimitForPre;

  return {
    title: body.title,
    keywords: body.keywords,
    description: body.description,
    category: body.category,
    subject: body.subject,
    topic: body.topic,
    timeLimit,
    // Older clients did not send a separate premium limit. In that case use
    // the basic limit so the required Prisma field is still populated.
    timeLimitPremium: body.timeLimitPremium ?? timeLimit,
    type: body.type,
    hasBasic: body.hasBasic,
    hasPremium: body.hasPremium,
    basicType: body.basicType,
    premiumType: body.premiumType,
  } as Prisma.QuizUncheckedCreateInput;
}

export async function GET() {
  await requireAdmin();
  const quizzes = await db.quiz.findMany();
  return NextResponse.json(quizzes);
}

export async function POST(req: Request) {
  try {
    await requireAdmin(); // consistent security

    const body = await req.json();
    const { title } = body;

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      // 1. check existing
      const existingQuiz = await tx.quiz.findUnique({
        where: { title },
      });

      if (existingQuiz) {
        return { existing: true, quiz: existingQuiz };
      }

      // 2. create quiz
      const newQuiz = await tx.quiz.create({
        data: getQuizData(body),
      });

      // 3. create notification
      await tx.notification.create({
        data: {
          title: `New Quiz: ${newQuiz.title}`,
          path: `/quiz-test/${newQuiz.id}`,
          type: "QUIZ",
          entityId: newQuiz.id,
        },
      });

      return { existing: false, quiz: newQuiz };
    });

    if (result.existing) {
      return NextResponse.json(
        { message: "Quiz already exists", quiz: result.quiz },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { message: "Quiz created successfully", quiz: result.quiz },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create quiz error:", error);
    return NextResponse.json(
      { message: "Create failed" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {

    await requireAdmin(); // consistent security
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");

    if (!idParam) {
      return NextResponse.json({ message: "Quiz ID is required" }, { status: 400 });
    }

    const id = Number(idParam); // ✅ convert string to number

    if (isNaN(id)) {
      return NextResponse.json({ message: "Invalid quiz ID or For edit Go to the dashboard and click edit" }, { status: 400 });
    }

    const body = await req.json();

    const updatedQuiz = await db.quiz.update({
      where: { id }, // ✅ now it's a number
      data: getQuizData(body),
    });

    return NextResponse.json(
      { message: "Quiz updated successfully", quiz: updatedQuiz },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error updating quiz:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ message: "Quiz not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Failed to update quiz" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(); // ✅ throw-based auth

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      const quizId = Number(id);

      // 1. check quiz
      const quiz = await tx.quiz.findUnique({
        where: { id: quizId },
      });

      if (!quiz) {
        throw new Error("NOT_FOUND");
      }

      // 2. delete notifications
      await tx.notification.deleteMany({
        where: {
          type: "QUIZ",
          entityId: quizId,
        },
      });

      // 3. delete quiz
      return tx.quiz.delete({
        where: { id: quizId },
      });
    });

    return NextResponse.json({ success: true, quiz: result });

  } catch (error: any) {
    if (error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    console.error("Delete failed:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
