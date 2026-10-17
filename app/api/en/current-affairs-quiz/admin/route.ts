
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// GET: Fetch all quiz posts or one post by ID
export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (id) {
      const post = await db.currentAffairsQuizPost.findUnique({
        where: { id },
        include: {
          currentAffairsQuizzes: true,
        },
      });

      if (!post) {
        return NextResponse.json(
          { error: "Quiz post not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, post });
    }

    const posts = await db.currentAffairsQuizPost.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        currentAffairsQuizzes: true,
      },
    });

    return NextResponse.json({ success: true, posts });
  } catch (error) {
    console.error("GET quiz posts error:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH: Update a quiz post by ID
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Missing quiz post ID" },
        { status: 400 }
      );
    }

    const allowedFields = [
      "title",
      "topic",
      "timeLimit",
      "keywords",
      "description",
    ] as const;

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    const updated = await db.currentAffairsQuizPost.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (error) {
    console.error("PATCH quiz post error:", error);

    return NextResponse.json(
      { error: "Update failed" },
      { status: 500 }
    );
  }
}

// POST: Create a new quiz post
export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const body = await req.json();

    const {
      title,
      topic,
      timeLimit,
      keywords,
      description,
      quizzes,
    } = body;

    if (!title || !topic || !keywords || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const post = await tx.currentAffairsQuizPost.create({
        data: {
          title,
          topic,
          timeLimit: timeLimit ?? 15,
          keywords,
          description,
          ...(Array.isArray(quizzes) && quizzes.length > 0
            ? {
                currentAffairsQuizzes: {
                  create: quizzes.map((quiz) => ({
                    questionText: quiz.questionText,
                    options: quiz.options,
                    solutionText: quiz.solutionText,
                    correctOption: quiz.correctOption,
                    marksPositive: quiz.marksPositive,
                    marksNegative: quiz.marksNegative,
                    level: quiz.level,
                  })),
                },
              }
            : {}),
        },
        include: {
          currentAffairsQuizzes: true,
        },
      });
await tx.notification.create({
  data: {
    title: `New Current Affairs Quiz: ${title}`,
    path: `/current-affairs-quiz/${post.id}`,
    type: "CURRENT_AFFAIR",
  },
});

      return post;
    });

    return NextResponse.json(
      { success: true, post: result },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST quiz post error:", error);

    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "A quiz post with this title already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create quiz post" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a quiz post by ID
export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin();
    if (session instanceof NextResponse) return session;

    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Missing quiz post ID" },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const post = await tx.currentAffairsQuizPost.findUnique({
        where: { id },
      });

      if (!post) {
        return null;
      }

      await tx.notification.deleteMany({
        where: {
          entityId: Number(post.id),
          type: "CURRENT_AFFAIR",
        },
      });

      return tx.currentAffairsQuizPost.delete({
        where: { id },
      });
    });

    if (!result) {
      return NextResponse.json(
        { error: "Quiz post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, post: result });
  } catch (error) {
    console.error("DELETE quiz post error:", error);

    return NextResponse.json(
      { error: "Failed to delete quiz post" },
      { status: 500 }
    );
  }
}
