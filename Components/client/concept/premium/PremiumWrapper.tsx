"use client";

import { useState } from "react";
import QuizWrapper from "@/Components/client/common-component/quiz-frontend/QuizWrapper";
import DetailedExplanation from "./DetailedExplanation";
import ImportanceForExam from "./ImportanceForExam";
import ExamFacts from "./ExamFacts";
import QuickNotes from "./QuickNotes";

type PremiumTab = "explanation" | "importance" | "facts" | "notes" | "quiz";

export default function PremiumWrapper({
  postId,
  timeLimit,
  topic,
}: {
  postId: number;
  timeLimit: number;
  topic: string;
}) {
  const [activeTab, setActiveTab] = useState<PremiumTab>("explanation");
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:bg-[#242424]">
      <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-700">
        <p className="text-xs font-bold uppercase tracking-wider text-[#047077]">
          Premium Concept
        </p>
        <h2 className="mt-1 text-xl font-bold dark:text-white">
          Concept Mastery
        </h2>
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-2 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setActiveTab("explanation")}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${activeTab === "explanation" ? "bg-[#047077] text-white" : "text-slate-600 hover:bg-teal-50 hover:text-[#047077] dark:text-slate-300"}`}
        >
          Detailed Explanation
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("importance")}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${activeTab === "importance" ? "bg-[#047077] text-white" : "text-slate-600 hover:bg-teal-50 hover:text-[#047077] dark:text-slate-300"}`}
        >
          Importance for Exam
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("facts")}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${activeTab === "facts" ? "bg-[#047077] text-white" : "text-slate-600 hover:bg-teal-50 hover:text-[#047077] dark:text-slate-300"}`}
        >
          Exam Facts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("notes")}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${activeTab === "notes" ? "bg-[#047077] text-white" : "text-slate-600 hover:bg-teal-50 hover:text-[#047077] dark:text-slate-300"}`}
        >
          Quick Notes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("quiz")}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${activeTab === "quiz" ? "bg-[#047077] text-white" : "text-slate-600 hover:bg-teal-50 hover:text-[#047077] dark:text-slate-300"}`}
        >
          Premium Quiz
        </button>
      </div>
      <div className="min-h-56 p-5">
        {activeTab === "explanation" && <DetailedExplanation postId={postId} />}
        {activeTab === "importance" && <ImportanceForExam postId={postId} />}
        {activeTab === "facts" && <ExamFacts postId={postId} />}
        {activeTab === "notes" && <QuickNotes postId={postId} />}
        {activeTab === "quiz" && (
          <QuizWrapper
            apiPath="/api/en/concept/client/premium/quiz"
            parentId={postId}
            timeLimit={timeLimit}
            topic={topic}
          />
        )}
      </div>
    </section>
  );
}
