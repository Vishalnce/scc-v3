import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// Get exam facts for a current-affairs post.
export async function GET(req: NextRequest) {
  try {



    await requireAdmin();

    

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const examFacts = await db.currentAffairsExamFacts.findMany({
      where: { currentAffairsId: postId },
    
    });

    return NextResponse.json({ examFacts });
  } catch (error) {
    console.error("Failed to fetch exam facts:", error);
    return NextResponse.json({ error: "Failed to fetch exam facts" }, { status: 500 });
  }
}

// Create exam facts for a current-affairs post.
export async function POST(req: NextRequest) {
  try {

        await requireAdmin();

    const { postId, examFactsText } = await req.json();

    if (!postId || !examFactsText?.trim()) {
      return NextResponse.json(
        { error: "postId and examFactsText are required" },
        { status: 400 }
      );
    }

    const examFact = await db.currentAffairsExamFacts.create({
      data: {
        currentAffairsId: postId,
        examFactsText: examFactsText.trim(),
      },
    });

    return NextResponse.json({ success: true, examFact }, { status: 201 });
  } catch (error) {
    console.error("Failed to create exam facts:", error);
    return NextResponse.json({ error: "Failed to create exam facts" }, { status: 500 });
  }
}

// Update exam facts by its id.
export async function PUT(req: NextRequest) {
  try {


        await requireAdmin();
    

    const { id, examFactsText } = await req.json();

    if (!id || !examFactsText?.trim()) {
      return NextResponse.json(
        { error: "id and examFactsText are required" },
        { status: 400 }
      );
    }

    const examFact = await db.currentAffairsExamFacts.update({
      where: { id },
      data: { examFactsText: examFactsText.trim() },
    });

    return NextResponse.json({ success: true, examFact });
  } catch (error) {
    console.error("Failed to update exam facts:", error);
    return NextResponse.json({ error: "Failed to update exam facts" }, { status: 500 });
  }
}

// Delete exam facts belonging to a current-affairs post.
export async function DELETE(req: NextRequest) {
  try {
  

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const examFact = await db.currentAffairsExamFacts.delete({
      where: { currentAffairsId: postId },
    });

    return NextResponse.json({ success: true, examFact });
  } catch (error) {
    console.error("Failed to delete exam facts:", error);
    return NextResponse.json({ error: "Failed to delete exam facts" }, { status: 500 });
  }
}
