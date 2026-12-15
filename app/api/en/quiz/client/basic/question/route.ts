import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  const value = req.nextUrl.searchParams.get("quizId");
  const quizId = Number(value);
  if (!value || !Number.isInteger(quizId) || quizId <= 0)
    return NextResponse.json({ error: "quizId is required" }, { status: 400 });
  try {
    const questions = await db.quizQuestionBasic.findMany({
      where: { quizId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(questions);
  } catch (error) {
    console.error("GET BASIC QUIZ QUESTIONS ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch basic questions" },
      { status: 500 },
    );
  }
}
