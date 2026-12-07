import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireActiveSubscription } from "@/lib/subscription/valid-subscription/subCheck";

// Returns the premium quiz questions for one current-affairs post.
export async function GET(req: NextRequest) {
  try {

    const access = await requireActiveSubscription();
    if (!access.ok) return access.response;
    const parentId = Number(new URL(req.url).searchParams.get("parentId"));

    if (!Number.isInteger(parentId) || parentId <= 0) {
      return NextResponse.json(
        { error: "A valid parentId is required" },
        { status: 400 },
      );
    }

    const questions = await db.currentAffairsPremiumQuiz.findMany({
      where: { currentAffairsId: parentId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error(
      "Failed to fetch premium current-affairs quiz questions:",
      error,
    );
    return NextResponse.json(
      { error: "Failed to fetch premium current-affairs quiz questions" },
      { status: 500 },
    );
  }
}
