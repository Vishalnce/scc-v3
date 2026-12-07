"use client";
import { useEffect, useMemo, useState } from "react";
import QuizIntro from "./QuizIntro";
import QuizQuestion from "./QuizQuestion";
import QuizLogin from "./QuizLogin";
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

  const [timeTaken, setTimeTaken] = useState<number>(0);

  const [rawQuestions, setRawQuestions] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<QuizLanguage>("english");

  const questions = useMemo(
    () =>
      rawQuestions
        .map((question) => toQuizQuestion(question, language))
        .filter((question): question is QuizQuestionData => question !== null),
    [language, rawQuestions],
  );
  const hasHindi = rawQuestions.every((question) =>
    hasQuestionLanguage(question, "hindi"),
  );

  const totalQuestion = questions.length;

  async function fetchQuizQuestions() {
    try {
      setLoading(true);
      const res = await fetch(
        `${apiPath}?parentId=${parentId}`,
        { cache: "no-store" },
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data: unknown = await res.json();
      setRawQuestions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("The error in quiz part is", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchQuizQuestions();
  }, [apiPath, parentId]);

  useEffect(() => {
    if (!hasHindi && language === "hindi") setLanguage("english");
  }, [hasHindi, language]);

  if (loading) {
    return (
      <div className="min-h-[520px] w-full rounded-2xl bg-gray-100 dark:bg-[#343435] p-6 flex flex-col items-center justify-center text-center">
        <div className="h-10 w-10 rounded-full border-4 border-[#047077]/20 border-t-[#047077] animate-spin" />
        <p className="mt-5 text-xl font-bold text-[#047077]">Loading quiz...</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
          Hang tight, your questions are on the way.
        </p>
      </div>
    );
  }

  if (questions.length === 0) return null;

  let content;

  if (stage === "intro") {
    content = (
      <QuizIntro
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
        topic={topic}
        timeLimit={timeLimit}
        setTimeTaken={setTimeTaken}
        onFinish={(a) => {
          setAnswers(a);
          setStage("result");
        }}
      />
    );
  }

  if (stage === "result") {
    content = (
      <QuizResult
        quizData={questions}
        answers={answers}
        onRestart={() => setStage("intro")}
      />
    );
  }

  //  single wrapper for all
  return (
    <div className="dark:bg-black bg-[#F8FAFC] ">
      <div className="max-w-[1400px] mx-auto w-[70%]  max-md:w-[90%] py-4 flex flex-col items-center justify-center">
        {/* Header */}
        <div className="py-4 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold">Live quiz</p>
          <p className="text-[#6F6F6F]">Your Daily Exam Prep Partner</p>
        </div>

        <div className="mb-2 flex rounded-xl border border-[#047077] p-1">
          {(["english", "hindi"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setLanguage(tab)}
              disabled={tab === "hindi" && !hasHindi}
              className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                language === tab
                  ? "bg-[#047077] text-white"
                  : "text-[#047077] hover:bg-[#E6F7F8]"
              } disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {tab === "english" ? "English" : "हिंदी"}
            </button>
          ))}
        </div>

        {/* Dynamic Component */}
        {content}
      </div>
    </div>
  );
}
