import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// GET /api/en/current-affairs-quiz/client/quiz/basic?parentId=1
// Returns every basic question belonging to the supplied quiz manager.
export async function GET(request: NextRequest) {
  try {
    const parentId = Number(
      new URL(request.url).searchParams.get("parentId"),
    );

    if (!Number.isInteger(parentId) || parentId <= 0) {
      return NextResponse.json(
        { error: "A valid parentId is required" },
        { status: 400 },
      );
    }

    const quizzes = await db.currentAffairsQuizBasic.findMany({
      where: { currentAffairsQuizManagerId: parentId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ quizzes });
  } catch (error) {
    console.error("GET client basic current-affairs quizzes error:", error);
    return NextResponse.json(
      { error: "Failed to fetch basic current-affairs quiz questions" },
      { status: 500 },
    );
  }
}
