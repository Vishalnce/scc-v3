import { NextRequest, NextResponse } from "next/server";
import { ExamStatus } from "@prisma/client";

import db from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    // GET /api/en/upcoming-exam/client?slug=ssc-cgl
    if (slug) {
      const post = await db.upcomingExam.findUnique({
        where: { slug },
      });

      if (!post) {
        return NextResponse.json({ error: "Exam not found" }, { status: 404 });
      }

      return NextResponse.json({ post });
    }

    // GET /api/en/upcoming-exam/client?page=1&limit=10
    const page = Math.max(Number(searchParams.get("page")) || 1, 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const search = searchParams.get("search")?.trim();
    const year = Number(searchParams.get("year"));
    const status = searchParams.get("status");

    const where = {
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" as const } },
              { fullName: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
      ...(Number.isInteger(year) && year > 0 ? { year } : {}),
      ...(status && Object.values(ExamStatus).includes(status as ExamStatus)
        ? { status: status as ExamStatus }
        : {}),
    };

    const [posts, totalCount] = await Promise.all([
      db.upcomingExam.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.upcomingExam.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      totalCount,
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error("Error fetching upcoming exams:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
