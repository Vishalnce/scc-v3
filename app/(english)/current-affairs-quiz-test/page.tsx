import QuizWrapper from "@/Components/client/quiz-test/QuizWrapper";
import db from "@/lib/db";
import { notFound } from "next/navigation";

export default async function CurrentAffairsQuizTestPage({
  searchParams,
}: {
  searchParams: Promise<{
    quizId?: string;
    mode?: "basic" | "premium";
  }>;
}) {
  const { quizId: quizIdParam, mode } = await searchParams;
  const quizId = Number(quizIdParam);

  if (!Number.isInteger(quizId) || quizId <= 0) notFound();

  const quiz = await db.currentAffairsQuizManager.findUnique({
    where: { id: quizId },
  });

  if (!quiz) notFound();

  const quizMode = mode === "premium" ? "premium" : "basic";
  const timeLimit =
    quizMode === "basic" ? quiz.timeLimitBasic : quiz.timeLimitPremium;

  return (
    <QuizWrapper
      quizId={quizId}
      timeLimit={timeLimit}
      subject="Current Affairs"
      topic={quiz.topic}
      apiPath={`/api/en/current-affairs-quiz/client/quiz/${quizMode}`}
      idParam="parentId"
      responseKey="quizzes"
    />
  );
}
