
import { NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const quizId = searchParams.get("quizId");

    if (!quizId) {
      return NextResponse.json(
        { error: "quizId query param is required" },
        { status: 400 }
      );
    }

    const quizPost = await db.currentAffairsQuizPost.findUnique({
      where: { id: quizId },
      include: {
        currentAffairsQuizzes: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!quizPost) {
      return NextResponse.json(
        { error: "Quiz post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: quizPost.id,
      title: quizPost.title,
      topic: quizPost.topic,
      timeLimit: quizPost.timeLimit,
      description: quizPost.description,
      keywords: quizPost.keywords,
      questions: quizPost.currentAffairsQuizzes,
    });
  } catch (error) {
    console.error("Fetch quiz data error:", error);

    return NextResponse.json(
      { error: "Failed to fetch quiz data" },
      { status: 500 }
    );
  }
}
