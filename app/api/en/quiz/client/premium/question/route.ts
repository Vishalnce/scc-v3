import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  const value = req.nextUrl.searchParams.get("quizId");
  const quizId = Number(value);
  if (!value || !Number.isInteger(quizId) || quizId <= 0)
    return NextResponse.json({ error: "quizId is required" }, { status: 400 });
  try {
    const questions = await db.quizQuestionPremium.findMany({
      where: { quizId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(questions);
  } catch (error) {
    console.error("GET PREMIUM QUIZ QUESTIONS ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch premium questions" },
      { status: 500 },
    );
  }
}
