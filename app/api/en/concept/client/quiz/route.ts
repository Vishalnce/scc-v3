import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  const conceptId = Number(new URL(req.url).searchParams.get("parentId"));

  if (!Number.isInteger(conceptId) || conceptId <= 0) {
    return NextResponse.json({ error: "A valid parentId is required" }, { status: 400 });
  }

  const quizzes = await db.conceptQuiz.findMany({
    where: { conceptId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(quizzes);
}
