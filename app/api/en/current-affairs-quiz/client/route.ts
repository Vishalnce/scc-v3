import { NextRequest, NextResponse } from "next/server";

import db from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const postId = Number(new URL(req.url).searchParams.get("postId"));

    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json(
        { error: "A valid postId is required" },
        { status: 400 }
      );
    }

    const questions = await db.currentAffairsQuiz.findMany({
      where: { currentAffairsId: postId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error("Failed to fetch current-affairs quiz questions:", error);
    return NextResponse.json(
      { error: "Failed to fetch current-affairs quiz questions" },
      { status: 500 }
    );
  }
}
