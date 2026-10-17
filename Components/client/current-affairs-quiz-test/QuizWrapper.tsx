
"use client";

import { useEffect, useState } from "react";
import QuizIntro from "./QuizIntro";
import QuizResult from "./QuizResult";
import QuizTest from "./QuizTest";

export default function QuizSection({
  quizId,
  timeLimit,
  subject,
  topic,
}: {
  quizId: string;
  timeLimit: number;
  subject: string;
  topic: string;
}) {
  const [stage, setStage] = useState<"intro" | "quiz" | "result">("intro");

  const [answers, setAnswers] = useState<
    { questionId: string; answer: number | null }[]
  >([]);

  const [timeTaken, setTimeTaken] = useState<number>(0);

  const [questions, setQuestions] = useState<any[]>([]);

async function fetchQuizPost(postId: string) {
  try {
    const res = await fetch(
      `/api/en/current-affairs-quiz-question/client?quizId=${encodeURIComponent(postId)}`,
      { cache: "no-store" }
    );

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();

    setQuestions(
      Array.isArray(data.questions) ? data.questions : []
    );
  } catch (error) {
    console.error("Error fetching quiz questions:", error);
  }
}

  const noOfQuestions = questions.length;

  useEffect(() => {
    fetchQuizPost(quizId);
  }, [quizId]);

  if (stage === "intro") {
    return (
      <QuizIntro
        onStart={() => setStage("quiz")}
        subject={subject}
        timeLimt={timeLimit}
        noOfQuestion={noOfQuestions}
      />
    );
  }

  if (stage === "quiz") {
    return (
      <QuizTest
        questions={questions}
        topic={topic}
        timeLimit={timeLimit}
        setTimeTaken={setTimeTaken}
        onFinish={(answers) => {
          setAnswers(answers);
          setStage("result");
        }}
      />
    );
  }

  if (stage === "result") {
    return (
      <QuizResult
        questions={questions}
        quizId={quizId}
        topic={topic}
        timeTaken={timeTaken}
        timeLimit={timeLimit}
        answers={answers}
        onRestart={() => setStage("intro")}
      />
    );
  }

  return null;
}
