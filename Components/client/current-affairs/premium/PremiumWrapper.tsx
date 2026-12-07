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
import DetailedExplanation from "./DetailedExplanation";
import ImportanceForExam from "./ImportanceForExam";
import ExamFacts from "./ExamFacts";
import QuickNotes from "./QuickNotes";
import PracticeMcqs from "./PracticeMcqs";
import QuizWrapper from "@/Components/client/common-component/quiz-frontend/QuizWrapper";

type PremiumTabId = "explanation" | "importance" | "facts" | "notes" | "quiz";

type PremiumTab = {
  id: PremiumTabId;
  label: string;
  description: string;
  icon: IconType;
};

const premiumTabs: PremiumTab[] = [
  {
    id: "explanation",
    label: "Detailed Explanation",
    description:
      "Understand the important concepts behind this current-affairs topic.",
    icon: FaBookOpen,
  },
  {
    id: "importance",
    label: "Importance for Exams",
    description: "See why this topic matters for your exam preparation.",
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
    description: "Practice questions based on this current-affairs post.",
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
  const activeIndex = premiumTabs.findIndex((tab) => tab.id === activeTab);
  const activeContent = premiumTabs[activeIndex];
  const ActiveIcon = activeContent.icon;

  const selectTab = (index: number) => {
    setActiveTab(premiumTabs[index].id);
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight")
      nextIndex = (index + 1) % premiumTabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + premiumTabs.length) % premiumTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = premiumTabs.length - 1;

    if (nextIndex === null) return;

    event.preventDefault();
    selectTab(nextIndex);
    document
      .getElementById(`premium-tab-${premiumTabs[nextIndex].id}`)
      ?.focus();
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full bg-[#047077]"
            aria-hidden="true"
          />
          <p className="text-xs font-bold uppercase tracking-wider text-[#047077]">
            Premium
          </p>
        </div>
        <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
          Concept Mastery
        </h2>
      </div>

      <div className="sticky top-[72px] z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div
          className="flex min-w-0 gap-1 overflow-x-auto px-2 pt-2 sm:px-4 md:grid md:grid-cols-5 md:gap-2 md:overflow-visible"
          role="tablist"
          aria-label="Premium learning sections"
          aria-orientation="horizontal"
        >
          {premiumTabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`premium-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`premium-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`flex min-w-[132px] flex-1 flex-col items-center gap-1.5 rounded-t-xl border-b-2 px-3 py-3 text-center text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047077] focus-visible:ring-offset-2 md:min-w-0 ${
                  isActive
                    ? "border-[#047077] bg-teal-50 text-[#047077]"
                    : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#047077]"
                }`}
              >
                <Icon className="text-lg" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`premium-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`premium-tab-${activeTab}`}
        className="min-h-72 px-4 py-6 sm:px-6 sm:py-8"
      >
        <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg text-[#047077]">
            <ActiveIcon aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{activeContent.label}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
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
              apiPath="/api/en/current-affairs/client/premium/quiz"
              parentId={postId}
              timeLimit={timeLimit}
              topic="Current Affairs"
            />
          ))}

        <nav
          className="mt-10 flex items-center justify-between gap-4 border-t border-slate-200 pt-5"
          aria-label="Premium section navigation"
        >
          {activeIndex > 0 ? (
            <button
              type="button"
              onClick={() => selectTab(activeIndex - 1)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#047077] hover:text-[#047077] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047077] focus-visible:ring-offset-2"
            >
              ← Previous Section
            </button>
          ) : (
            <span />
          )}

          {activeIndex < premiumTabs.length - 1 && (
            <button
              type="button"
              onClick={() => selectTab(activeIndex + 1)}
              className="rounded-lg bg-[#047077] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#035d63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047077] focus-visible:ring-offset-2"
            >
              Next Section →
            </button>
          )}
        </nav>
      </div>
    </section>
  );
}
