import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import db from "@/lib/db";

const conceptModes = ["basic", "premium"] as const;
type ConceptMode = (typeof conceptModes)[number];

function getMode(value: string | null): ConceptMode | null {
  if (!value) return "basic";
  return conceptModes.includes(value as ConceptMode)
    ? (value as ConceptMode)
    : null;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1,
  );
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(searchParams.get("limit") || "10", 10) || 10),
  );
  const mode = getMode(searchParams.get("mode"));

  if (!mode) {
    return NextResponse.json(
      { error: "mode must be either 'basic' or 'premium'" },
      { status: 400 },
    );
  }

  const category = searchParams.get("category");
  const subject = searchParams.get("subject");
  const topic = searchParams.get("topic");
  const date = searchParams.get("date");
  const where: Prisma.ConceptWhereInput = {};

  if (category) where.category = category;
  if (subject) where.subject = subject;
  if (topic) where.topic = topic;

  if (date) {
    const targetDate = new Date(date);
    if (Number.isNaN(targetDate.getTime())) {
      return NextResponse.json(
        { error: "date must be a valid date" },
        { status: 400 },
      );
    }
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);
    where.createdAt = { gte: targetDate, lt: nextDate };
  }

  // Mode controls which content experience the card opens. It must not
  // filter out the Concept itself: premium resources are optional relations
  // and may be added after the main concept has been created.

  const [posts, totalCount] = await Promise.all([
    db.concept.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.concept.count({ where }),
  ]);

  return NextResponse.json({
    posts,
    totalCount,
    page,
    mode,
    filters: { category, subject, topic },
  });
}
