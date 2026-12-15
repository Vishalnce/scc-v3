import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  const value = req.nextUrl.searchParams.get("quizId");
  const quizId = Number(value);

  if (!value || !Number.isInteger(quizId) || quizId <= 0) {
    return NextResponse.json({ error: "quizId is required" }, { status: 400 });
  }

  try {
    const passages = await db.comprehensionPassagePremium.findMany({
      where: { quizId },
      orderBy: { createdAt: "asc" },
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return NextResponse.json(passages);
  } catch (error) {
    console.error("GET PREMIUM COMPREHENSION ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch premium comprehension" },
      { status: 500 },
    );
  }
}
