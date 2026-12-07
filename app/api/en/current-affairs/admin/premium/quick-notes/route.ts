import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// Get quick notes for a current-affairs post.
export async function GET(req: NextRequest) {
  try {



    await requireAdmin();

    

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const quickNotes = await db.currentAffairsQuickNotes.findMany({
      where: { currentAffairsId: postId },
    
    });

    return NextResponse.json({ quickNotes });
  } catch (error) {
    console.error("Failed to fetch quick notes:", error);
    return NextResponse.json({ error: "Failed to fetch quick notes" }, { status: 500 });
  }
}

// Create quick notes for a current-affairs post.
export async function POST(req: NextRequest) {
  try {

        await requireAdmin();

    const { postId, quickNotesText } = await req.json();

    if (!postId || !quickNotesText?.trim()) {
      return NextResponse.json(
        { error: "postId and quickNotesText are required" },
        { status: 400 }
      );
    }

    const quickNote = await db.currentAffairsQuickNotes.create({
      data: {
        currentAffairsId: postId,
        quickNotesText: quickNotesText.trim(),
      },
    });

    return NextResponse.json({ success: true, quickNote }, { status: 201 });
  } catch (error) {
    console.error("Failed to create quick notes:", error);
    return NextResponse.json({ error: "Failed to create quick notes" }, { status: 500 });
  }
}

// Update quick notes by its id.
export async function PUT(req: NextRequest) {
  try {


        await requireAdmin();
    

    const { id, quickNotesText } = await req.json();

    if (!id || !quickNotesText?.trim()) {
      return NextResponse.json(
        { error: "id and quickNotesText are required" },
        { status: 400 }
      );
    }

    const quickNote = await db.currentAffairsQuickNotes.update({
      where: { id },
      data: { quickNotesText: quickNotesText.trim() },
    });

    return NextResponse.json({ success: true, quickNote });
  } catch (error) {
    console.error("Failed to update quick notes:", error);
    return NextResponse.json({ error: "Failed to update quick notes" }, { status: 500 });
  }
}

// Delete quick notes belonging to a current-affairs post.
export async function DELETE(req: NextRequest) {
  try {
  

    const { searchParams } = new URL(req.url);
    const postId = Number(searchParams.get("postId"));

    if (!postId) {
      return NextResponse.json({ error: "A valid postId is required" }, { status: 400 });
    }

    const quickNote = await db.currentAffairsQuickNotes.delete({
      where: { currentAffairsId: postId },
    });

    return NextResponse.json({ success: true, quickNote });
  } catch (error) {
    console.error("Failed to delete quick notes:", error);
    return NextResponse.json({ error: "Failed to delete quick notes" }, { status: 500 });
  }
}
