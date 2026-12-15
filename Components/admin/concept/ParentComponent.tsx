"use client";

import { useState } from "react";
import PostFormConcepts from "./PostFormConcepts";
import CommonPremiumEditor from "../CommonComponents/PremiumEditor/CommonPremiumEditor";
import QuestionWarpper from "../CommonComponents/quiz-question/QuestionWarpper";

type ConceptPost = {
  id: number;
  title: string;
  slug: string;
  topic: string;
  summary: string;
  keywords: string;
  description: string;
  editorHtml: string;
  timeLimit: number;
  timeLimitPremium: number;
  timeToRead: number;
  toc: string;
};

export default function ParentComponent({
  post,
  editPostId,
}: {
  post?: ConceptPost;
  editPostId?: number | null;
}) {
  const [postId, setPostId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("post");
  const currentPostId = postId ?? editPostId ?? null;
  const tabs = [
    { id: "post", label: "Post Form" },
    { id: "questions", label: "Questions" },
    { id: "explanation", label: "Detailed Explanation" },
    { id: "importance", label: "Importance for Exam" },
    { id: "facts", label: "Exam Facts" },
    { id: "notes", label: "Quick Notes" },
    { id: "premium", label: "Premium Quiz" },
  ];

  return (
    <section className="mx-auto w-full max-w-[1440px] p-4 sm:p-6">
      <div className="mb-5 flex flex-col items-center border-b border-slate-200 pb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {post ? "Edit Concept" : "Create a Concept"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add the concept details, questions, and supporting study material.
        </p>

        <div
          className="mt-5 flex w-full justify-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Concept sections"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const isLocked = tab.id !== "post" && !currentPostId;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={isLocked}
                title={
                  isLocked
                    ? "Save the concept first to unlock this section."
                    : undefined
                }
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        className="rounded-xl border border-slate-200 bg-slate-50/50 py-5 shadow-sm sm:py-7"
      >
        {activeTab === "post" && (
          <PostFormConcepts post={post} setPostId={setPostId} />
        )}
        {activeTab === "questions" && (
          <QuestionWarpper
            id={currentPostId}
            apiPath="/api/en/concept/admin/quiz"
          />
        )}
        {activeTab === "explanation" && (
          <CommonPremiumEditor
            postId={currentPostId}
            path="/api/en/concept/admin/premium/detailed-explanation"
            entityLabel="concept"
          />
        )}
        {activeTab === "importance" && (
          <CommonPremiumEditor
            postId={currentPostId}
            path="/api/en/concept/admin/premium/importance-for-exam"
            entityLabel="concept"
          />
        )}
        {activeTab === "facts" && (
          <CommonPremiumEditor
            postId={currentPostId}
            path="/api/en/concept/admin/premium/exam-facts"
            entityLabel="concept"
          />
        )}
        {activeTab === "notes" && (
          <CommonPremiumEditor
            postId={currentPostId}
            path="/api/en/concept/admin/premium/quick-notes"
            entityLabel="concept"
          />
        )}
        {activeTab === "premium" && (
          <QuestionWarpper
            id={currentPostId}
            apiPath="/api/en/concept/admin/premium/quiz"
          />
        )}
      </div>
    </section>
  );
}
