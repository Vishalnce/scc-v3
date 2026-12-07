import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireActiveSubscription } from "@/lib/subscription/valid-subscription/subCheck";

export async function GET(req: NextRequest) {
  try {
    const access = await requireActiveSubscription();
    if (!access.ok) return access.response;
    const postId = Number(new URL(req.url).searchParams.get("postId"));

    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Valid postId is required" }, { status: 400 });
    }

    const importance = await db.currentAffairsImportance.findUnique({
      where: { currentAffairsId: postId },
    });

    if (!importance) {
      return NextResponse.json({ error: "Importance content not found" }, { status: 404 });
    }

    return NextResponse.json(importance);
  } catch (error) {
    console.error("GET current-affairs importance error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
