"use client";

import { useEffect, useMemo, useState } from "react";
import HindiQuizIntro from "./HindiQuizIntro";
import QuizIntro from "./QuizIntro";
import QuizQuestion from "./QuizQuestion";
import QuizResult from "./QuizResult";
import {
  hasQuestionLanguage,
  toQuizQuestion,
  type QuizLanguage,
  type QuizQuestion as QuizQuestionData,
} from "./types";

export default function QuizSection({
  apiPath,
  parentId,
  timeLimit,
  topic,
}: {
  apiPath: string;
  parentId: number;
  timeLimit: number;
  topic: string;
}) {
  const [stage, setStage] = useState<"intro" | "quiz" | "login" | "result">(
    "intro",
  );
  const [answers, setAnswers] = useState<
    { questionId: string; answer: number | null }[]
  >([]);
  const [, setTimeTaken] = useState(0);
  const [rawQuestions, setRawQuestions] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<QuizLanguage>("english");

  // In Both mode, English is the main question and Hindi is shown below it.
  const questions = useMemo(
    () =>
      rawQuestions
        .map((question) =>
          toQuizQuestion(question, language === "both" ? "english" : language),
        )
        .filter((question): question is QuizQuestionData => question !== null),
    [language, rawQuestions],
  );

  const hindiQuestions = useMemo(
    () =>
      language === "both"
        ? rawQuestions
            .map((question) => toQuizQuestion(question, "hindi"))
            .filter(
              (question): question is QuizQuestionData => question !== null,
            )
        : undefined,
    [language, rawQuestions],
  );

  const hasHindi = rawQuestions.every((question) =>
    hasQuestionLanguage(question, "hindi"),
  );

  useEffect(() => {
    async function fetchQuizQuestions() {
      try {
        setLoading(true);
        const res = await fetch(`${apiPath}?parentId=${parentId}`, {
          cache: "no-store",
        });

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

        const data: unknown = await res.json();
        setRawQuestions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("The error in quiz part is", error);
      } finally {
        setLoading(false);
      }
    }

    fetchQuizQuestions();
  }, [apiPath, parentId]);

  useEffect(() => {
    if (!hasHindi && language !== "english") setLanguage("english");
  }, [hasHindi, language]);

  if (loading) {
    return (
      <div className="min-h-[520px] w-full rounded-2xl bg-gray-100 p-6 text-center dark:bg-[#343435]">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#047077]/20 border-t-[#047077]" />
        <p className="mt-5 text-xl font-bold text-[#047077]">Loading quiz...</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
          Hang tight, your questions are on the way.
        </p>
      </div>
    );
  }

  if (questions.length === 0) return null;

  const IntroComponent = language === "hindi" ? HindiQuizIntro : QuizIntro;
  const totalQuestion = questions.length;
  let content;

  if (stage === "intro") {
    content = (
      <IntroComponent
        timeLimit={timeLimit}
        totalQuestion={totalQuestion}
        onStart={() => setStage("quiz")}
      />
    );
  }

  if (stage === "quiz") {
    content = (
      <QuizQuestion
        questions={questions}
        hindiQuestions={hindiQuestions}

        timeLimit={timeLimit}
        setTimeTaken={setTimeTaken}
        onFinish={(newAnswers) => {
          setAnswers(newAnswers);
          setStage("result");
        }}
      />
    );
  }

  if (stage === "result") {
    content = (
      <QuizResult
        quizData={questions}
        hindiQuizData={hindiQuestions}
        answers={answers}
        onRestart={() => setStage("intro")}
      />
    );
  }

  return (
    <div className="bg-[#F8FAFC] dark:bg-black">
      <div className="mx-auto flex w-[90%] max-w-[1400px] flex-col items-center justify-center py-4 md:w-[70%]">
        <div className="py-4 text-center">
          <p className="text-2xl font-bold">Live quiz</p>
          <p className="text-[#6F6F6F]">Your Daily Exam Prep Partner</p>
        </div>

        <div className="mb-2 flex max-w-full flex-wrap justify-center gap-1 rounded-xl border border-[#047077] p-1">
          {(["english", "hindi", "both"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setLanguage(tab)}
              disabled={tab !== "english" && !hasHindi}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition sm:px-5 ${
                language === tab
                  ? "bg-[#047077] text-white"
                  : "text-[#047077] hover:bg-[#E6F7F8]"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {tab === "english"
                ? "English"
                : tab === "hindi"
                  ? "हिंदी"
                  : "A / अ"}
            </button>
          ))}
        </div>

        {content}
      </div>
    </div>
  );
}
