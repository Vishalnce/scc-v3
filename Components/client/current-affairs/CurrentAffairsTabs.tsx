"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

import CurrentAffairsArticle from "./CurrentAffairsArticle";
import QuizWrapper from "@/Components/client/common-component/quiz-frontend/QuizWrapper";
import PremiumWrapper from "./premium/PremiumWrapper";

type Tab = "article" | "quiz" | "paid";

export default function CurrentAffairsTabs({
  toc,
  html,
  parentId,
  timeLimit,
  timeLimitPremium,
  topic,
}: {
  toc?: string;
  html?: string;
  parentId: number;
  timeLimit: number;
  timeLimitPremium: number | null;
  topic: string;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("article");
  const { data: session, status } = useSession();
  const hasPremiumAccess =
    status === "authenticated" &&
    session.user.isSessionActive === true &&
    session.user.isPaid === true;

  const tabs: { id: Tab; label: string }[] = [
    { id: "article", label: "Article" },
    { id: "quiz", label: "Quiz" },
    { id: "paid", label: "Paid Features" },
  ];

  return (
    <div className="border-2 rounded-2xl overflow-hidden">
      <div className="flex border-b-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 px-4 py-3 font-semibold transition ${
              activeTab === tab.id
                ? "bg-[#047077] text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "article" && <CurrentAffairsArticle html={html} toc={toc} />}
      {activeTab === "quiz" && (
        <QuizWrapper
          apiPath="/api/en/current-affairs-quiz/client"
          parentId={parentId}
          timeLimit={timeLimit}
          topic={topic}
        />
      )}
      {activeTab === "paid" && (
        <div className="relative overflow-hidden">
          {hasPremiumAccess ? (
            <PremiumWrapper postId={parentId} timeLimit={timeLimitPremium} />
          ) : (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none select-none blur-md"
              >
                <PremiumWrapper
                  postId={parentId}
                  timeLimit={timeLimitPremium}
                />
              </div>
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 p-6 backdrop-blur-[2px]">
                <div className="max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl ring-1 ring-slate-200">
                  <p className="text-lg font-bold text-slate-900">
                    Unlock Premium Content
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Buy a subscription to access premium explanations, notes,
                    exam facts, and practice MCQs.
                  </p>
                  <Link
                    href="/subscription"
                    className="mt-4 inline-flex rounded-lg bg-[#047077] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#035d63]"
                  >
                    Buy Subscription
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
