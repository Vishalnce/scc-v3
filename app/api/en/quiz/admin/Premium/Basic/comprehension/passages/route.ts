import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { requireAdmin } from "@/lib/adminCheck";

// POST /api/en/comprehension/admin/passages
export async function POST(req: NextRequest) {
    try {
        await requireAdmin();

        const body = await req.json();

        const quizId = Number(body.quizId);

        const passageText =
            typeof body.passageText === "string"
                ? body.passageText.trim()
                : "";

        // -----------------------------
        // Validation
        // -----------------------------

        if (!Number.isInteger(quizId) || quizId <= 0) {
            return NextResponse.json(
                { message: "Invalid quizId" },
                { status: 400 }
            );
        }

        if (!passageText) {
            return NextResponse.json(
                { message: "Passage text is required" },
                { status: 400 }
            );
        }

        if (passageText.length > 50000) {
            return NextResponse.json(
                { message: "Passage text is too long" },
                { status: 400 }
            );
        }

        // -----------------------------
        // Check quiz
        // -----------------------------

        const quiz = await db.quiz.findUnique({
            where: {
                id: quizId,
            },
            select: {
                id: true,
            },
        });

        if (!quiz) {
            return NextResponse.json(
                { message: "Quiz not found" },
                { status: 404 }
            );
        }

        // -----------------------------
        // Create passage
        // -----------------------------

        const passage =
            await db.comprehensionPassagePremium.create({
                data: {
                    quizId,
                    passageText,
                },
                select: {
                    id: true,
                    quizId: true,
                    passageText: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

        return NextResponse.json(
            {
                message: "Passage created successfully",
                passage,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error(
            "CREATE COMPREHENSION PASSAGE ERROR:",
            error
        );

        return NextResponse.json(
            {
                message: "Failed to create passage",
            },
            { status: 500 }
        );
    }
}

// GET /api/en/comprehension/admin/passages?quizId=25
export async function GET(req: NextRequest) {
    try {
        await requireAdmin();

        const { searchParams } = new URL(req.url);

        const quizId = Number(
            searchParams.get("quizId")
        );

        if (!Number.isInteger(quizId) || quizId <= 0) {
            return NextResponse.json(
                { message: "Valid quizId is required" },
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
                category: true,
                subject: true,
                topic: true,
                timeLimit: true,
            },
        });

        if (!quiz) {
            return NextResponse.json(
                { message: "Quiz not found" },
                { status: 404 }
            );
        }

        const passages =
            await db.comprehensionPassagePremium.findMany({
                where: {
                    quizId,
                },
                orderBy: {
                    createdAt: "asc",
                },
                include: {
                    questions: {
                        orderBy: {
                            createdAt: "asc",
                        },
                    },
                },
            });

        return NextResponse.json({
            quiz,
            passages,
        });
    } catch (error) {
        console.error(
            "GET COMPREHENSION PASSAGES ERROR:",
            error
        );

        return NextResponse.json(
            {
                message: "Failed to fetch passages",
            },
            { status: 500 }
        );
    }
}