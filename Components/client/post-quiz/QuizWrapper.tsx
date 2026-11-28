"use client";
import { useEffect, useState } from "react";
import QuizIntro from "./QuizIntro";
import QuizQuestion from "./QuizQuestion";
import QuizLogin from "./QuizLogin";
import QuizResult from "./QuizResult";

export default function QuizSection({
  postId,
  timeLimit,
  topic,
}: {
  postId: number;
  timeLimit: number;
  topic: string;
}) {
  const [stage, setStage] = useState<"intro" | "quiz" | "login" | "result">(
    "intro"
  );

  const [answers, setAnswers] = useState<
    { questionId: string; answer: number | null }[]
  >([]);

  const [timeTaken, setTimeTaken] = useState<number>(0);

  const [questions, setQuestion] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const totalQuestion = questions.length;

  async function fetchQuizPost(postId: number) {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/en/current-affairs-quiz/client?postId=${postId}`,
        { cache: "no-store" }
      );

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      setQuestion(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("The error in quiz part is", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchQuizPost(postId);
  }, [postId]);

  if (loading) {
    return (
      <div className="min-h-[520px] w-full rounded-2xl bg-gray-100 dark:bg-[#343435] p-6 flex flex-col items-center justify-center text-center">
        <div className="h-10 w-10 rounded-full border-4 border-[#047077]/20 border-t-[#047077] animate-spin" />
        <p className="mt-5 text-xl font-bold text-[#047077]">Loading quiz...</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">Hang tight, your questions are on the way.</p>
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

        {/* Dynamic Component */}
        {content}
      </div>
    </div>
  );
}
