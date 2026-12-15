import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const id = params.get("id");
  if (id) {
    const quizId = Number(id);
    if (!Number.isInteger(quizId) || quizId <= 0) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const quiz = await db.quiz.findUnique({ where: { id: quizId } });
    return quiz ? NextResponse.json(quiz) : NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.get("limit")) || 10));
  const where: Prisma.QuizWhereInput = {};
  for (const key of ["category", "subject", "topic"] as const) { const value = params.get(key); if (value) where[key] = value; }
  const [posts, totalCount] = await Promise.all([
    db.quiz.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" } }),
    db.quiz.count({ where }),
  ]);
  return NextResponse.json({ posts, totalCount, page, limit });
}
