import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// Get all detailed explanations for a current-affairs post.
export async function GET(req: NextRequest) {
  try {



    await requireAdmin();

    

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const explanations = await db.currentAffairsDetailedExplanation.findMany({
      where: { currentAffairsId: postId },
    
    });

    return NextResponse.json({ explanations });
  } catch (error) {
    console.error("Failed to fetch detailed explanations:", error);
    return NextResponse.json({ error: "Failed to fetch explanations" }, { status: 500 });
  }
}

// Create a detailed explanation for a current-affairs post.
export async function POST(req: NextRequest) {
  try {

        await requireAdmin();

    const { postId, explanationText } = await req.json();

    if (!postId || !explanationText) {
      return NextResponse.json(
        { error: "postId and explanationText are required" },
        { status: 400 }
      );
    }

    const explanation = await db.currentAffairsDetailedExplanation.create({
      data: {
        currentAffairsId: postId,
        explanationText: explanationText,
      },
    });

    return NextResponse.json({ success: true, explanation }, { status: 201 });
  } catch (error) {
    console.error("Failed to create detailed explanation:", error);
    return NextResponse.json({ error: "Failed to create explanation" }, { status: 500 });
  }
}

// Update one detailed explanation by its id.
export async function PUT(req: NextRequest) {
  try {


        await requireAdmin();
    

    const { id, explanationText } = await req.json();

    if (!id || !explanationText) {
      return NextResponse.json(
        { error: "id and explanationText are required" },
        { status: 400 }
      );
    }

    const explanation = await db.currentAffairsDetailedExplanation.update({
      where: { id },
      data: { explanationText: explanationText },
    });

    return NextResponse.json({ success: true, explanation });
  } catch (error) {
    console.error("Failed to update detailed explanation:", error);
    return NextResponse.json({ error: "Failed to update explanation" }, { status: 500 });
  }
}

// Delete the detailed explanation belonging to a current-affairs post.
export async function DELETE(req: NextRequest) {
  try {
  

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const explanation = await db.currentAffairsDetailedExplanation.delete({
      where: { currentAffairsId: postId },
    });

    return NextResponse.json({ success: true, explanation });
  } catch (error) {
    console.error("Failed to delete detailed explanations:", error);
    return NextResponse.json({ error: "Failed to delete explanations" }, { status: 500 });
  }
}
