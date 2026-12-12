import { NextResponse } from "next/server";
import db from "@/lib/db"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // `parentId` keeps this endpoint compatible with the shared quiz UI used
    // by the editorial tabs; `postId` is retained for existing callers.
    const postIdParam = searchParams.get("parentId") ?? searchParams.get("postId");


    if (postIdParam) {

      
      const postId = parseInt(postIdParam, 10);

      if (isNaN(postId)) {
        return NextResponse.json({ error: "Invalid postId" }, { status: 400 });
      }

      // Fetch questions filtered by postId
      const questions = await db.editorialQuiz.findMany({
        where: { editorialId: postId },
        orderBy: { createdAt: "desc" },
      });
  

      return NextResponse.json(questions);
    }

    return NextResponse.json(
      { error: "Either postId or quesId query param is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Fetch questions error:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}
