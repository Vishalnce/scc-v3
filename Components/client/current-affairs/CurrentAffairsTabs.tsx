"use client";

import { useState } from "react";

import CurrentAffairsArticle from "./CurrentAffairsArticle";
import QuizWrapper from "@/Components/client/post-quiz/QuizWrapper";

type Tab = "article" | "quiz" | "paid";

export default function CurrentAffairsTabs({
  html,
  postId,
  timeLimit,
  topic,
}: {
  html?: string;
  postId: number;
  timeLimit: number;
  topic: string;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("article");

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

      {activeTab === "article" && <CurrentAffairsArticle html={html} />}
      {activeTab === "quiz" && (
        <QuizWrapper postId={postId} timeLimit={timeLimit} topic={topic} />
      )}
      {activeTab === "paid" && <div className="p-6">Paid feature</div>}
    </div>
  );
}
