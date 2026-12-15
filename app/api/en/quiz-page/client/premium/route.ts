import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import db from "@/lib/db";

const select = {
  id: true,
  title: true,
  description: true,
  keywords: true,
  category: true,
  subject: true,
  topic: true,
  timeLimitPremium: true,
  type: true,
  hasPremium: true,
  premiumType: true,
  questionsPremium: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      english: true,
      hindi: true,
      correctOption: true,
      marksPositive: true,
      marksNegative: true,
      level: true,
    },
  },
  comprehensionPassagesPremium: {
    orderBy: { createdAt: "asc" as const },
    select: {
      id: true,
      passageText: true,
      questions: {
        orderBy: { createdAt: "asc" as const },
        select: {
          id: true,
          questionText: true,
          options: true,
          solution: true,
          correctOption: true,
          marksPositive: true,
          marksNegative: true,
          level: true,
        },
      },
    },
  },
} as const;

export async function GET(req: NextRequest) {
  try {
    const value = req.nextUrl.searchParams.get("quizId");
    if (value !== null) {
      const quizId = Number(value);
      if (!Number.isInteger(quizId) || quizId <= 0)
        return NextResponse.json({ error: "Invalid quizId" }, { status: 400 });
      const quiz = await db.quiz.findFirst({
        where: { id: quizId, hasPremium: true },
        select,
      });
      if (!quiz)
        return NextResponse.json(
          { error: "Premium quiz not found" },
          { status: 404 },
        );
      return NextResponse.json({ quiz });
    }
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.nextUrl.searchParams.get("limit")) || 10));
    const where: Prisma.QuizWhereInput = { hasPremium: true };
    for (const key of ["category", "subject", "topic"] as const) {
      const filter = req.nextUrl.searchParams.get(key);
      if (filter) where[key] = filter;
    }
    const date = req.nextUrl.searchParams.get("date");
    if (date) {
      const start = new Date(date);
      if (Number.isNaN(start.getTime())) return NextResponse.json({ error: "Invalid date" }, { status: 400 });
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.createdAt = { gte: start, lt: end };
    }
    const [quizzes, totalCount] = await Promise.all([
      db.quiz.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" }, select }),
      db.quiz.count({ where }),
    ]);
    return NextResponse.json({ posts: quizzes, totalCount, page, mode: "premium" });
  } catch (error) {
    console.error("GET PREMIUM QUIZ PAGE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch premium quizzes" },
      { status: 500 },
    );
  }
}
