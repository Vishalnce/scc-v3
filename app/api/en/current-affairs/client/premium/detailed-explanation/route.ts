import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireActiveSubscription } from "@/lib/subscription/valid-subscription/subCheck";

// GET: Fetch the detailed explanation for one current-affairs post.
export async function GET(req: NextRequest) {
  try {

    const access = await requireActiveSubscription();
    if (!access.ok) return access.response;
    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json(
        { error: "Valid postId is required" },
        { status: 400 }
      );
    }

    const detailedExplanation = await db.currentAffairsDetailedExplanation.findUnique({
      where: { currentAffairsId: postId },
    });

    if (!detailedExplanation) {
      return NextResponse.json(
        { error: "Detailed explanation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(detailedExplanation);
  } catch (error) {
    console.error("GET current-affairs detailed explanation error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
