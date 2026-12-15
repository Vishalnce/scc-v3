import { NextResponse } from "next/server";
import db from "@/lib/db"
import { requireAdmin } from "@/lib/adminCheck";

export async function POST(req: Request) {
  try {

    await requireAdmin();
    const body = await req.json();

    const { parentId, ...rest } = body;
    const parentIdNumber = Number(parentId);

    if (!Number.isInteger(parentIdNumber) || parentIdNumber <= 0) {
      return NextResponse.json({ error: "parentId is required" }, { status: 400 });
    }

    const question = await db.quizQuestionPremium.create({
      data: {
        ...rest,
        quiz: {
          connect: { id: parentIdNumber },
        },
      },
    });

    return NextResponse.json(question);
  } catch (error) {
    console.error("Create quiz error:", error);
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);

    const parentIdParam = searchParams.get("parentId");
    const quesId = searchParams.get("quesId");

    if (quesId) {
      // Fetch one question by id
      const question = await db.quizQuestionPremium.findUnique({
        where: { id: quesId },
      });

      if (!question) {
        return NextResponse.json({ error: "Question not found" }, { status: 404 });
      }

      return NextResponse.json(question);
    }

    if (parentIdParam) {
      const parentId = parseInt(parentIdParam, 10);

      if (isNaN(parentId)) {
        return NextResponse.json({ error: "Invalid parentId" }, { status: 400 });
      }

      const questions = await db.quizQuestionPremium.findMany({
        where: { quizId: parentId },
        orderBy: { createdAt: "desc" },
      });
  

      return NextResponse.json(questions);
    }

    return NextResponse.json(
      { error: "Either parentId or quesId query param is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Fetch questions error:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const quesIdParam = searchParams.get("quesId");

    if (!quesIdParam) {
      return NextResponse.json({ error: "quesId is required" }, { status: 400 });
    }

    // Assuming your question ID is a string (like UUID)
    // If it's number, parseInt can be used here instead
    const quesId = quesIdParam;

    // Delete the question by id
    await db.quizQuestionPremium.delete({
      where: { id: quesId },
    });

    return NextResponse.json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Delete question error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}


export async function PATCH(req: Request) {
  try {

    await requireAdmin();
    const body = await req.json();

    const { quesId } = body;

    if (!quesId) {
      return NextResponse.json(
        { error: "quesId is required for update" },
        { status: 400 }
      );
    }

    //  Clean undefined values
    const updateData = Object.fromEntries(
      Object.entries(body).filter(
        ([key, value]) => key !== "quesId" && key !== "parentId" && value !== undefined
      )
    );

    const updatedQuestion = await db.quizQuestionPremium.update({
      where: {
        id: quesId, // Ã¢Å¡Â Ã¯Â¸Â adjust if string ID
      },
      data: updateData,
    });

    return NextResponse.json(updatedQuestion);

  } catch (error: unknown) {
    console.error("Update question error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Update failed",
      },
      { status: 500 }
    );
  }
}
