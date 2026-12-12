import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

type QuizManagerPayload = {
  id?: number;
  title?: string;
  slug?: string;
  alt?: string;
  topic?: string;
  summary?: string;
  keywords?: string;
  description?: string;
  timeLimitBasic?: number;
  timeLimitPremium?: number;
};

const includeQuizRelations = {
  basicQuizzes: true,
  premiumQuizzes: true,
};

// GET: Fetch all quiz managers, or one manager by integer id / slug.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();

    const url = new URL(req.url);
    const idParam = url.searchParams.get("id");
    const slug = url.searchParams.get("slug");

    if (idParam !== null) {
      const id = Number(idParam);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ error: "A valid ID is required" }, { status: 400 });
      }

      const quizManager = await db.currentAffairsQuizManager.findUnique({
        where: { id },
        include: includeQuizRelations,
      });

      if (!quizManager) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, quizManager });
    }

    if (slug) {
      const quizManager = await db.currentAffairsQuizManager.findUnique({
        where: { slug },
        include: includeQuizRelations,
      });

      if (!quizManager) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, quizManager });
    }

    const quizManagers = await db.currentAffairsQuizManager.findMany({
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ success: true, quizManagers });
  } catch (error) {
    console.error("GET current-affairs quiz manager error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// PATCH: Edit a quiz manager by ID.
export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();

    const body = (await req.json()) as QuizManagerPayload;
    const { id, ...data } = body;

    if (!Number.isInteger(id) || !id || id <= 0) {
      return NextResponse.json({ error: "A valid ID is required" }, { status: 400 });
    }

    const quizManager = await db.currentAffairsQuizManager.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, quizManager });
  } catch (error: unknown) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    if (errorCode === "P2025") {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }
    if (errorCode === "P2002") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    console.error("PATCH current-affairs quiz manager error:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

// POST: Create a quiz manager.
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const body = (await req.json()) as QuizManagerPayload;
    const {
      title,
      slug,
      alt,
      topic,
      summary,
      keywords,
      description,
      timeLimitBasic,
      timeLimitPremium,
    } = body;

    if (
      !title ||
      !slug ||
      typeof timeLimitBasic !== "number" ||
      !Number.isInteger(timeLimitBasic) ||
      typeof timeLimitPremium !== "number" ||
      !Number.isInteger(timeLimitPremium)
    ) {
      return NextResponse.json(
        { error: "Title, slug, and both quiz time limits are required" },
        { status: 400 },
      );
    }

    const quizManager = await db.currentAffairsQuizManager.create({
      data: {
        title,
        slug,
        alt: alt || "",
        topic: topic || "",
        summary: summary || "",
        keywords: keywords || "",
        description: description || "",
        timeLimitBasic,
        timeLimitPremium,
      },
    });

    return NextResponse.json({ success: true, quizManager }, { status: 201 });
  } catch (error: unknown) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    if (errorCode === "P2002") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    console.error("POST current-affairs quiz manager error:", error);
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}

// DELETE: Delete a quiz manager by integer ID or slug.
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();

    const url = new URL(req.url);
    const idParam = url.searchParams.get("id");
    const slug = url.searchParams.get("slug");

    if (idParam === null && !slug) {
      return NextResponse.json(
        { error: "An ID or slug is required" },
        { status: 400 },
      );
    }

    const where = slug
      ? { slug }
      : (() => {
          const id = Number(idParam);
          return Number.isInteger(id) && id > 0 ? { id } : null;
        })();

    if (!where) {
      return NextResponse.json({ error: "A valid ID is required" }, { status: 400 });
    }

    const quizManager = await db.currentAffairsQuizManager.delete({ where });
    return NextResponse.json({ success: true, quizManager });
  } catch (error: unknown) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : undefined;

    if (errorCode === "P2025") {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    console.error("DELETE current-affairs quiz manager error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
