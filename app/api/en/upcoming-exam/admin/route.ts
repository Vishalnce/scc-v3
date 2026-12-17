import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/adminCheck";
import db from "@/lib/db";

const dateFields = [
  "notificationDate",
  "applicationStartDate",
  "applicationLastDate",
  "examStartDate",
  "examEndDate",
];

function prepareExamData(body: Record<string, any>) {
  const data = { ...body };

  for (const field of dateFields) {
    if (data[field] === "") data[field] = null;
    if (data[field]) data[field] = new Date(`${data[field]}T00:00:00.000Z`);
  }

  return data;
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const slug = new URL(req.url).searchParams.get("slug");

    if (slug) {
      const post = await db.upcomingExam.findUnique({ where: { slug } });

      if (!post) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
      }

      return NextResponse.json({ success: true, post });
    }

    const posts = await db.upcomingExam.findMany({
      orderBy: { id: "desc" },
    });

    return NextResponse.json({ success: true, posts });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = prepareExamData(await req.json());

    const post = await db.$transaction(async (tx) => {
      const exam = await tx.upcomingExam.create({
        data: body as any,
      });

      await tx.notification.create({
        data: {
          title: `New Exam: ${exam.title}`,
          path: `/upcoming-exam-page/${exam.slug}`,
          type: "EXAM",
          entityId: exam.id,
        },
      });

      return exam;
    });

    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    console.error("POST error:", error);

    if (error.code === "P2002") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }

    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = prepareExamData(await req.json());

    const post = await db.upcomingExam.update({
      where: { slug: body.slug },
      data: body,
    });

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error("PATCH error:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const slug = new URL(req.url).searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const post = await db.$transaction(async (tx) => {
      const exam = await tx.upcomingExam.findUnique({ where: { slug } });

      if (!exam) {
        throw new Error("NOT_FOUND");
      }

      await tx.notification.deleteMany({
        where: { type: "EXAM", entityId: exam.id },
      });

      return tx.upcomingExam.delete({ where: { slug } });
    });

    return NextResponse.json({ success: true, post });
  } catch (error: any) {
    if (error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    console.error("DELETE error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
