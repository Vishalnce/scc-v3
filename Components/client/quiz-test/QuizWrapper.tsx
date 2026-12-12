"use client";

import { useCallback, useEffect, useState } from "react";
import QuizIntro from "./QuizIntro";
import QuizResult from "./QuizResult";
import QuizTest from "./QuizTest";

type QuizQuestion = {
  id: string;
  questionText: string;
  questionImage: string | null;
  options: { text?: string; image?: string }[];
  solutionText: string;
  correctOption: number;
  marksPositive: number | string;
  marksNegative: number | string;
  level: string;
  createdAt: string;
  updatedAt: string;
  hindi?: QuestionContent;
};

type QuestionContent = {
  questionText: string;
  questionImage: string | null;
  options: { text?: string; image?: string }[];
  solutionText: string;
};

type ApiQuestion = Omit<
  QuizQuestion,
  "questionText" | "questionImage" | "options" | "solutionText" | "hindi"
> & {
  english?: {
    questionText?: string;
    questionImage?: string | null;
    options?: { text?: string; image?: string }[];
    solution?: string;
  };
  hindi?: {
    questionText?: string;
    questionImage?: string | null;
    options?: { text?: string; image?: string }[];
    solution?: string;
  };
};

type QuizWrapperProps = {
  quizId: number;
  timeLimit: number;
  subject: string;
  topic: string;
  /** Endpoint that returns the quiz questions. */
  apiPath?: string;
  /** Name of the identifier query parameter expected by `apiPath`. */
  idParam?: string;
  /** Property containing questions when the API does not return an array. */
  responseKey?: string;
};

export default function QuizSection({
  quizId,
  timeLimit,
  subject,
  topic,
  apiPath = "/api/en/question/client",
  idParam = "quizId",
  responseKey,
}: QuizWrapperProps) {
  const [stage, setStage] = useState<"intro" | "quiz" | "result">("intro");
  const [answers, setAnswers] = useState<
    { questionId: string; answer: number | null }[]
  >([]);
  const [timeTaken, setTimeTaken] = useState(0);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [language, setLanguage] = useState<"english" | "hindi" | "both">(
    "english",
  );
  const handleQuizFinish = useCallback(
    (submittedAnswers: { questionId: string; answer: number | null }[]) => {
      setAnswers(submittedAnswers);
      setStage("result");
    },
    [],
  );

  async function fetchQuizPost(postId: number) {
    setIsLoading(true);
    setLoadError(null);

    try {
      const separator = apiPath.includes("?") ? "&" : "?";
      const url = `${apiPath}${separator}${encodeURIComponent(idParam)}=${encodeURIComponent(String(postId))}`;
      const response = await fetch(url, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: unknown = await response.json();
      const questionData = Array.isArray(data)
        ? data
        : data && typeof data === "object"
          ? (data as Record<string, unknown>)[responseKey ?? "questions"] ??
            (data as Record<string, unknown>).quizzes
          : undefined;

      if (!Array.isArray(questionData)) {
        throw new Error("Invalid question response");
      }

      // Prisma stores question content in `english`, but QuizTest expects
      // questionText, questionImage, options, and solutionText at the top level.
      setQuestions(
        (questionData as ApiQuestion[]).map((question) => ({
          ...question,
          questionText: question.english?.questionText ?? "",
          questionImage: question.english?.questionImage ?? null,
          options: Array.isArray(question.english?.options)
            ? question.english.options
            : [],
          solutionText: question.english?.solution ?? "",
          hindi:
            question.hindi &&
            typeof question.hindi.questionText === "string" &&
            Array.isArray(question.hindi.options)
              ? {
                  questionText: question.hindi.questionText,
                  questionImage: question.hindi.questionImage ?? null,
                  options: question.hindi.options,
                  solutionText: question.hindi.solution ?? "",
                }
              : undefined,
        })),
      );
    } catch (error) {
      console.error("The error in quiz part is", error);
      setQuestions([]);
      setLoadError("Could not load quiz questions.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setStage("intro");
    setAnswers([]);
    setLanguage("english");
    fetchQuizPost(quizId);
  }, [apiPath, idParam, quizId, responseKey]);

  if (stage === "intro") {
    return (
      <QuizIntro
        onStart={() => {
          if (!isLoading && questions.length > 0) setStage("quiz");
        }}
        subject={subject}
        timeLimt={timeLimit}
        noOfQuestion={questions.length}
        language={language}
        onLanguageChange={setLanguage}
        hasHindi={questions.some((question) => question.hindi)}
      />
    );
  }

  if (stage === "quiz") {
    if (isLoading) {
      return <p className="py-10 text-center">Loading quiz questions...</p>;
    }

    if (loadError || questions.length === 0) {
      return (
        <p className="py-10 text-center">
          {loadError ?? "No questions are available for this quiz."}
        </p>
      );
    }

    return (
      <QuizTest
        questions={questions}
        topic={topic}
        timeLimit={timeLimit}
        language={language}
        onLanguageChange={setLanguage}
        hasHindi={questions.some((question) => question.hindi)}
        setTimeTaken={setTimeTaken}
        onFinish={handleQuizFinish}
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
