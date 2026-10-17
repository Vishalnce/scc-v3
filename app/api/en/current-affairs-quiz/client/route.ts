import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const page = Math.max(
      1,
      parseInt(searchParams.get("page") || "1", 10)
    );

    const limit = Math.max(
      1,
      parseInt(searchParams.get("limit") || "10", 10)
    );

    const topic = searchParams.get("topic");
    const date = searchParams.get("date");

    const where: {
      topic?: string;
      createdAt?: {
        gte: Date;
        lt: Date;
      };
    } = {};

    if (topic) {
      where.topic = topic;
    }

    if (date) {
      const targetDate = new Date(date);

      if (Number.isNaN(targetDate.getTime())) {
        return NextResponse.json(
          { error: "Invalid date format" },
          { status: 400 }
        );
      }

      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);

      where.createdAt = {
        gte: targetDate,
        lt: nextDate,
      };
    }

    const [posts, totalCount] = await Promise.all([
      db.currentAffairsQuizPost.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          currentAffairsQuizzes: true,
        },
      }),

      db.currentAffairsQuizPost.count({
        where,
      }),
    ]);

    return NextResponse.json(
      {
        posts,
        totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to fetch current affairs quiz posts:", error);

    return NextResponse.json(
      { error: "Failed to fetch current affairs quiz posts" },
      { status: 500 }
    );
  }
}