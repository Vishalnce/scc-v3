import { NextRequest, NextResponse } from "next/server";

import db from "@/lib/db";

import { requireAdmin } from "@/lib/adminCheck";

// GET handler: Fetch all posts or a single post by `slug`
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");

    if (slug) {
      const post = await db.concept.findUnique({
        where: { slug },
        include: {
          conceptQuizzes: true,
          DetailedExplanation: true,
          Importance: true,
          ExamFacts: true,
          QuickNotes: true,
          PremiumQuiz: true,
        },
      });

      if (!post) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, post });
    }

    const posts = await db.concept.findMany({
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ success: true, posts });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// Edit handlere
export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();

    const {
      id,
      title,
      slug,
      summary,
      category,
      subject,
      topic,
      keywords,
      description,
      editorHtml,
      toc,
      timeToRead,
      timeLimit,
      timeLimitPremium,
    } = body;

    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: "A valid post id is required" }, { status: 400 });
    }

    // The edit-page response also contains related records (quizzes, notes,
    // explanations, and so on). They are not valid scalar update data here.
    const data = {
      title,
      slug,
      summary,
      category,
      subject,
      topic,
      keywords,
      description,
      editorHtml,
      toc,
      timeToRead,
      timeLimit,
      timeLimitPremium,
    };

    const updated = await db.concept.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (error) {
    console.error("PATCH error:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

// POST handler: Create a new post
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = await req.json();

    const {
      title,
      slug,
      summary,
      category,
      subject,
      topic,
      keywords,
      description,
      editorHtml,
      toc,
      timeToRead,
      timeLimit,
      timeLimitPremium,
    } = body;

    const data = {
      title,
      slug,
      summary,
      category,
      subject,
      topic,
      keywords,
      description,
      editorHtml,
      timeToRead,
      timeLimit,
      timeLimitPremium,
      toc,
    };

    const result = await db.$transaction(async (tx) => {
      const existingPost = await tx.concept.findUnique({ where: { slug } });

      if (existingPost) {
        const post = await tx.concept.update({
          where: { id: existingPost.id },
          data,
        });
        return { post, created: false };
      }

      const post = await tx.concept.create({ data });

      await tx.notification.create({
        data: {
          title: `New Concept: ${title}`,
          path: `/concept-page/${slug}`,
          type: "CONCEPT",
          entityId: post.id,
        },
      });

      return { post, created: true };
    });

    return NextResponse.json({ success: true, ...result });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    console.error("POST error:", errorMessage);

    // Optional: handle unique slug error
    if (errorCode === "P2002") {
      return NextResponse.json(
        { error: "Slug already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

// delter a post by slug

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin(); //

    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      // 1. find post
      const post = await tx.concept.findUnique({
        where: { slug },
      });

      if (!post) {
        throw new Error("Not found");
      }

      // 2. delete notifications
      await tx.notification.deleteMany({
        where: {
          type: "CONCEPT",
          entityId: post.id,
        },
      });

      // 3. delete post
      return tx.concept.delete({
        where: { slug },
      });
    });

    return NextResponse.json({ success: true, post: result });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";

    if (errorMessage === "Not found") {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    console.error("DELETE error:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
