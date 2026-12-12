import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

// Returns post information for posts that have Premium questions. A post is
// included even if it also has Basic questions; no question data is returned.
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const topic = searchParams.get("topic")?.trim();
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const requestedLimit = Number(searchParams.get("limit")) || 10;
    const limit = Math.min(Math.max(1, requestedLimit), 50);

    const where = topic
      ? { topic, premiumQuizzes: { some: {} } }
      : { premiumQuizzes: { some: {} } };

    const [quizzes, totalCount] = await Promise.all([
      db.currentAffairsQuizManager.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.currentAffairsQuizManager.count({ where }),
    ]);

    return NextResponse.json({
      quizzes,
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error("GET premium current-affairs quiz list error:", error);
    return NextResponse.json(
      { error: "Failed to fetch premium current-affairs quizzes" },
      { status: 500 },
    );
  }
}
