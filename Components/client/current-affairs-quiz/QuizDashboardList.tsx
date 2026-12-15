"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { CiClock2 } from "react-icons/ci";
import { GoChevronRight } from "react-icons/go";
import { SlCalender } from "react-icons/sl";
import EditButton from "./EditButton";
import DeleteButton from "./DeleteButton";

type QuizMode = "basic" | "premium";

type Quiz = {
  id: number;
  title: string;
  topic: string;
  timeLimitBasic: number;
  timeLimitPremium: number;
  createdAt: string;
};

type ApiResponse = {
  quizzes: Quiz[];
  totalPages: number;
};

const colors = [
  { bg: "bg-[#E9F3FF]", icon: "text-[#3B82F6]" },
  { bg: "bg-[#EBFFE4]", icon: "text-[#22C55E]" },
  { bg: "bg-[#FFF1DF]", icon: "text-[#F59E0B]" },
];

export default function QuizList({
  mode,
  topic,
}: {
  mode: QuizMode;
  topic?: string;
}) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const hasPremiumAccess =
    status === "authenticated" &&
    session?.user.isSessionActive === true &&
    session.user.isPaid === true;
  const isPremiumLocked = mode === "premium" && !hasPremiumAccess;

  useEffect(() => {
    async function getQuizzes() {
      setLoading(true);
      try {
        const query = new URLSearchParams({ page: "1", limit: "50" });
        if (topic) query.set("topic", topic);

        const firstResponse = await fetch(
          `/api/en/current-affairs-quiz/client/list/${mode}?${query.toString()}`,
        );
        if (!firstResponse.ok) throw new Error("Failed to fetch quizzes");

        const firstData: ApiResponse = await firstResponse.json();
        const allQuizzes = [...firstData.quizzes];

        for (let page = 2; page <= firstData.totalPages; page++) {
          query.set("page", String(page));
          const response = await fetch(
            `/api/en/current-affairs-quiz/client/list/${mode}?${query.toString()}`,
          );
          const data: ApiResponse = await response.json();
          allQuizzes.push(...data.quizzes);
        }

        setQuizzes(allQuizzes);
      } catch (error) {
        console.error("Failed to fetch quizzes:", error);
        setQuizzes([]);
      } finally {
        setLoading(false);
      }
    }

    getQuizzes();
  }, [mode, topic]);

  const quizContent = loading ? (
    <p className="text-center dark:text-white">Loading quizzes...</p>
  ) : !quizzes.length ? (
    <p className="text-center dark:text-white">
      No {mode === "basic" ? "free" : "premium"} quizzes available.
    </p>
  ) : (
    <div className="flex flex-wrap justify-between gap-9 max-md:flex-col max-md:items-center">
      {quizzes.map((quiz, index) => {
        const color = colors[index % colors.length];
        const timeLimit = mode === "basic" ? quiz.timeLimitBasic : quiz.timeLimitPremium;

        return (
          <article
            key={quiz.id}
            className="flex w-[30%] flex-col rounded-2xl bg-white shadow-[0_0_6px_rgba(0,0,0,0.2)] transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] dark:bg-[#242424] dark:shadow-[0_0_8px_rgba(0,0,0,0.5)] dark:hover:shadow-[0_10px_25px_rgba(0,0,0,0.45)] max-md:w-[90%]"
          >
            <div className={`flex min-h-[93px] flex-col items-start rounded-t-2xl px-8 pt-4 ${color.bg} dark:bg-[#303030]`}>
              <p className="inline-block rounded-full bg-[#FFFFFF80] px-3 py-1 text-sm capitalize text-gray-800 dark:bg-[#ffffff15] dark:text-gray-200">
                {quiz.topic}
              </p>
              <p className="py-4 text-lg font-bold line-clamp-2 text-gray-900 dark:text-white">
                {quiz.title}
              </p>
            </div>

            <div className="relative flex flex-row gap-4 rounded-2xl bg-white px-8 py-4 dark:bg-[#242424]">
              <div className="flex items-center gap-2 text-my-text-color dark:text-gray-300">
                <SlCalender />
                <p className="text-sm">
                  {new Date(quiz.createdAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-1 whitespace-nowrap text-my-text-color dark:text-gray-300">
                <CiClock2 />
                <p>{timeLimit} Min</p>
              </div>
              <Link
                href={`/current-affairs-quiz-test?quizId=${quiz.id}&mode=${mode}`}
              >
                <div className="absolute -top-5 right-8 rounded-full bg-white p-2 shadow-[0_0_6px_rgba(0,0,0,0.2)] dark:bg-[#303030] dark:shadow-[0_0_6px_rgba(0,0,0,0.6)]">
                  <GoChevronRight className={`my-auto size-6 ${color.icon}`} />
                </div>
              </Link>

              
            </div>

                {/* Button for edit and delete the quiz */}

          <div className= "  border-black flex justify-between w-[80%] mx-auto" >

            <EditButton id={quiz.id} />

            <DeleteButton id={quiz.id} />



          </div>


            
          </article>
        );
      })}
    </div>
  );

  if (!isPremiumLocked) return quizContent;

  return (
    <div className="relative min-h-[360px] overflow-hidden rounded-2xl">
      <div aria-hidden="true" className="pointer-events-none select-none blur-md">
        {quizContent}
      </div>
      <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/20 p-6 backdrop-blur-[2px]">
        <div className="max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl ring-1 ring-slate-200 dark:bg-[#242424] dark:ring-white/10">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            Unlock Premium Quizzes
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-gray-300">
            Subscribe to access premium current-affairs quizzes and detailed
            practice content.
          </p>
          <Link
            href="/subscription"
            className="mt-4 inline-flex rounded-lg bg-[#047077] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#035d63]"
          >
            Buy Subscription
          </Link>
        </div>
      </div>
    </div>
  );
}
