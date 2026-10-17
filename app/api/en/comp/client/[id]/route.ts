import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  _req: NextRequest,
  { params }: Context
) {
  try {
    const { id } = await params;

    const quizId = Number(id);

    if (
      !Number.isInteger(quizId) ||
      quizId <= 0
    ) {
      return NextResponse.json(
        { message: "Invalid quiz id" },
        { status: 400 }
      );
    }

    const quiz = await db.quiz.findUnique({
      where: {
        id: quizId,
      },

      select: {
        id: true,
        title: true,
        description: true,
        keywords: true,
        category: true,
        subject: true,
        topic: true,
        timeLimit: true,
        type: true,

        comprehensionPassages: {
          orderBy: {
            createdAt: "asc",
          },

          select: {
            id: true,
            passageText: true,

            questions: {
              orderBy: {
                createdAt: "asc",
              },

              select: {
                id: true,
                questionText: true,
                options: true,
                correctOption: true,
                solution: true,
                marksPositive: true,
                marksNegative: true,
                level: true,
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json(
        { message: "Quiz not found" },
        { status: 404 }
      );
    }

    if (
      quiz.comprehensionPassages.length === 0
    ) {
      return NextResponse.json(
        {
          message: "No comprehension content found",
          quiz,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      quiz,
    });
  } catch (error) {
    console.error(
      "GET CLIENT COMPREHENSION ERROR:",
      error
    );

    return NextResponse.json(
      {
        message: "Failed to fetch comprehension",
      },
      { status: 500 }
    );
  }
}