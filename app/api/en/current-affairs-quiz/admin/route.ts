
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// GET: Fetch questions for a current-affairs post or one question by ID.
export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const url = new URL(req.url);
    const quesId = url.searchParams.get("quesId");
    const postId = url.searchParams.get("postId");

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

    const currentAffairsId = Number(postId);

    if (!Number.isInteger(currentAffairsId) || currentAffairsId <= 0) {
      return NextResponse.json(
        { error: "postId is required" },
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

    const body = await req.json();
    const { quesId, postId, ...data } = body;

    if (!quesId) {
      return NextResponse.json(
        { error: "Missing question ID" },
        { status: 400 }
      );
    }

    const allowedFields = [
      "questionText",
      "options",
      "solutionText",
      "correctOption",
      "marksPositive",
      "marksNegative",
      "level",
    ] as const;

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    const updated = await db.currentAffairsQuiz.update({
      where: { id: quesId },
      data: {
        ...updateData,
        ...(postId ? { currentAffairsId: Number(postId) } : {}),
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

    const body = await req.json();

    const {
      postId,
      currentAffairsId,
      questionText,
      options,
      solutionText,
      correctOption,
      marksPositive,
      marksNegative,
      level,
    } = body;

    const affairId = Number(currentAffairsId ?? postId);

    if (
      !Number.isInteger(affairId) ||
      !questionText ||
      !Array.isArray(options) ||
      !solutionText ||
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
        questionText,
        options,
        solutionText,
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
  } catch (error: any) {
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
