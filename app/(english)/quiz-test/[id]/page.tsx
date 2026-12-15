import React from "react";
import { notFound } from "next/navigation";
import CommentWrapper from "@/Components/client/comment/CommentWrapper";
import ComprehensionClientWrapper from "@/Components/client/comprehension-test/ComprehensionClientWrapper";
import type { QuizData } from "@/Components/client/comprehension-test/types";
import QuizWrapper from "@/Components/client/quiz-test/QuizWrapper";

type QuizMode = "basic" | "premium";
type QuizType = "quiz" | "comprehension";

type TierQuiz = {
  id: number;
  title: string;
  description?: string;
  category: string;
  subject: string;
  topic: string;
  type?: QuizType;
  basicType?: QuizType | null;
  premiumType?: QuizType | null;
  timeLimit: number;
  timeLimitPremium?: number;
  questions?: unknown[];
  questionsPremium?: unknown[];
  comprehensionPassages?: QuizData["comprehensionPassages"];
  comprehensionPassagesPremium?: QuizData["comprehensionPassages"];
};

async function getTierQuiz(quizId: string, mode: QuizMode) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const response = await fetch(
    `${siteUrl}/api/en/quiz-page/client/${mode}?quizId=${encodeURIComponent(quizId)}`,
    { cache: "no-store" },
  );

  if (!response.ok) return null;

  const data = (await response.json()) as { quiz?: TierQuiz };
  return data.quiz ?? null;
}

export default async function QuizTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const { id } = await params;
  const { mode: requestedMode } = await searchParams;
  const mode: QuizMode = requestedMode === "premium" ? "premium" : "basic";
  const quiz = await getTierQuiz(id, mode);

  if (!quiz) notFound();

  // The selected tier controls the test type. `type` is only a legacy fallback.
  const quizType =
    mode === "premium"
      ? quiz.premiumType ?? quiz.type ?? "quiz"
      : quiz.basicType ?? quiz.type ?? "quiz";
  const questions = mode === "premium" ? quiz.questionsPremium ?? [] : quiz.questions ?? [];
  const passages =
    mode === "premium"
      ? quiz.comprehensionPassagesPremium ?? []
      : quiz.comprehensionPassages ?? [];
  const timeLimit = mode === "premium" ? quiz.timeLimitPremium ?? quiz.timeLimit : quiz.timeLimit;

  let test: React.ReactNode;

  if (quizType === "comprehension") {
    const comprehensionQuiz: QuizData = {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      category: quiz.category,
      subject: quiz.subject,
      topic: quiz.topic,
      timeLimit,
      comprehensionPassages: passages,
    };

    test = <ComprehensionClientWrapper quiz={comprehensionQuiz} />;
  } else if (questions.length > 0) {
    test = (
      <QuizWrapper
        quizId={quiz.id}
        timeLimit={timeLimit}
        topic={quiz.topic}
        subject={quiz.subject}
        apiPath={`/api/en/quiz/client/${mode}/question`}
        idParam="quizId"
      />
    );
  } else {
    test = (
      <p className="py-10 text-center">
        No questions are available for this {mode} quiz yet.
      </p>
    );
  }

  return (
    <>
      {test}
      <CommentWrapper parentId={quiz.id} parentType="quizId" />
    </>
  );
}
