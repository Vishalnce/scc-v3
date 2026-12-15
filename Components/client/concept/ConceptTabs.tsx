"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import QuizWrapper from "@/Components/client/common-component/quiz-frontend/QuizWrapper";
import EditorialArticle from "@/Components/client/editorial/EditorialArticle";
import PremiumWrapper from "./premium/PremiumWrapper";

type Tab = "article" | "quiz" | "premium";

export default function ConceptTabs({
  html,
  toc,
  parentId,
  timeLimit,
  timeLimitPremium,
  topic,
}: {
  html?: string;
  toc?: string;
  parentId: number;
  timeLimit: number;
  timeLimitPremium: number;
  topic: string;
}) {
  const [active, setActive] = useState<Tab>("article");
  const { data: session, status } = useSession();
  const hasPremiumAccess =
    status === "authenticated" &&
    session.user.isSessionActive === true &&
    session.user.isPaid === true;

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-[#E6F1F1] dark:border-[#3b4c4c]">
      <div className="flex border-b-2 border-[#E6F1F1] dark:border-[#3b4c4c]">
        <button
          type="button"
          onClick={() => setActive("article")}
          className={`flex-1 px-3 py-3 text-sm font-semibold transition sm:text-base ${active === "article" ? "bg-[#047077] text-white" : "bg-white text-gray-700 hover:bg-gray-100 dark:bg-[#242424] dark:text-gray-200 dark:hover:bg-[#303030]"}`}
        >
          Article
        </button>
        <button
          type="button"
          onClick={() => setActive("quiz")}
          className={`flex-1 px-3 py-3 text-sm font-semibold transition sm:text-base ${active === "quiz" ? "bg-[#047077] text-white" : "bg-white text-gray-700 hover:bg-gray-100 dark:bg-[#242424] dark:text-gray-200 dark:hover:bg-[#303030]"}`}
        >
          Quiz
        </button>
        <button
          type="button"
          onClick={() => setActive("premium")}
          className={`flex-1 px-3 py-3 text-sm font-semibold transition sm:text-base ${active === "premium" ? "bg-[#047077] text-white" : "bg-white text-gray-700 hover:bg-gray-100 dark:bg-[#242424] dark:text-gray-200 dark:hover:bg-[#303030]"}`}
        >
          Premium Concept
        </button>
      </div>
      <div className="p-4 sm:p-6">
        {active === "article" && <EditorialArticle html={html} toc={toc} />}
        {active === "quiz" && (
          <QuizWrapper
            apiPath="/api/en/concept/client/quiz"
            parentId={parentId}
            timeLimit={timeLimit}
            topic={topic}
          />
        )}
        {active === "premium" &&
          (hasPremiumAccess ? (
            <PremiumWrapper
              postId={parentId}
              timeLimit={timeLimitPremium}
              topic={topic}
            />
          ) : (
            <div className="rounded-2xl bg-slate-50 p-8 text-center dark:bg-[#303030]">
              <h2 className="text-xl font-bold dark:text-white">
                Unlock Premium Concept
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Get detailed explanations, exam facts, quick notes, and premium
                quizzes.
              </p>
              <Link
                href="/subscription"
                className="mt-5 inline-flex rounded-lg bg-[#047077] px-4 py-2 text-sm font-semibold text-white"
              >
                Buy Subscription
              </Link>
            </div>
          ))}
      </div>
    </div>
  );
}
