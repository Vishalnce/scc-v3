"use client";

import { useState, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import {
  FaBookOpen,
  FaBullseye,
  FaClipboardList,
  FaLightbulb,
  FaRegStickyNote,
} from "react-icons/fa";
import QuizWrapper from "@/Components/client/common-component/quiz-frontend/QuizWrapper";
import DetailedExplanation from "./DetailedExplanation";
import ImportanceForExam from "./ImportanceForExam";
import ExamFacts from "./ExamFacts";
import QuickNotes from "./QuickNotes";

type PremiumTabId = "explanation" | "importance" | "facts" | "notes" | "quiz";
type PremiumTab = {
  id: PremiumTabId;
  label: string;
  description: string;
  icon: IconType;
};

const tabs: PremiumTab[] = [
  {
    id: "explanation",
    label: "Detailed Explanation",
    description: "Understand the important concepts behind this editorial.",
    icon: FaBookOpen,
  },
  {
    id: "importance",
    label: "Importance for Exams",
    description: "See why this editorial matters for your exam preparation.",
    icon: FaBullseye,
  },
  {
    id: "facts",
    label: "Exam Facts & Traps",
    description: "Review key facts and commonly tested exam traps.",
    icon: FaLightbulb,
  },
  {
    id: "notes",
    label: "Quick Revision Notes",
    description: "Use short notes for quick, last-minute revision.",
    icon: FaRegStickyNote,
  },
  {
    id: "quiz",
    label: "Practice MCQs",
    description: "Practice questions based on this editorial.",
    icon: FaClipboardList,
  },
];

export default function PremiumWrapper({
  postId,
  timeLimit,
}: {
  postId: number;
  timeLimit: number | null;
}) {
  const [activeTab, setActiveTab] = useState<PremiumTabId>("explanation");
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const activeContent = tabs[activeIndex];
  const ActiveIcon = activeContent.icon;

  function selectTab(index: number) {
    setActiveTab(tabs[index].id);
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(nextIndex);
    document
      .getElementById(`editorial-premium-tab-${tabs[nextIndex].id}`)
      ?.focus();
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:bg-[#313131] dark:border-white/10">
      <div className="border-b border-slate-200 px-4 py-3 dark:border-white/10 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#047077]">
          Premium
        </p>
        <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
          Concept Mastery
        </h2>
      </div>
      <div className="sticky top-[72px] z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-[#313131]/95">
        <div
          className="flex gap-1 overflow-x-auto px-2 pt-2 sm:px-4 md:grid md:grid-cols-5 md:overflow-visible"
          role="tablist"
          aria-label="Editorial premium learning sections"
        >
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`editorial-premium-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`editorial-premium-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={`flex min-w-[132px] flex-1 flex-col items-center gap-1.5 rounded-t-xl border-b-2 px-3 py-3 text-center text-sm font-semibold transition md:min-w-0 ${isActive ? "border-[#047077] bg-teal-50 text-[#047077] dark:bg-[#047077]/20" : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#047077] dark:text-slate-300 dark:hover:bg-white/5"}`}
              >
                <Icon className="text-lg" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        id={`editorial-premium-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`editorial-premium-tab-${activeTab}`}
        className="min-h-72 px-4 py-6 sm:px-6 sm:py-8"
      >
        <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5 dark:border-white/10">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg text-[#047077] dark:bg-[#047077]/20">
            <ActiveIcon aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">
              {activeContent.label}
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-300">
              {activeContent.description}
            </p>
          </div>
        </div>
        {activeTab === "explanation" && <DetailedExplanation postId={postId} />}
        {activeTab === "importance" && <ImportanceForExam postId={postId} />}
        {activeTab === "facts" && <ExamFacts postId={postId} />}
        {activeTab === "notes" && <QuickNotes postId={postId} />}
        {activeTab === "quiz" &&
          (timeLimit === null ? (
            <p className="text-sm text-slate-500">
              The premium quiz time limit has not been configured yet.
            </p>
          ) : (
            <QuizWrapper
              apiPath="/api/en/editorial/client/premium/quiz"
              parentId={postId}
              timeLimit={timeLimit}
              topic="Editorial"
            />
          ))}
      </div>
    </section>
  );
}
