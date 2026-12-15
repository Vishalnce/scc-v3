import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const quizId = Number((await params).id);
  if (!Number.isInteger(quizId) || quizId <= 0) return NextResponse.json({ error: "Invalid quiz id" }, { status: 400 });
  const quiz = await db.quiz.findUnique({ where: { id: quizId } });
  return quiz ? NextResponse.json(quiz) : NextResponse.json({ error: "Quiz not found" }, { status: 404 });
}
