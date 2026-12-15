"use client";
import { useEffect, useState } from "react";
import React from "react";
import PostForm from "./PostForm";

import DetailedExplanation from "../current-affairs/DetailedExplanation/DetailedExaplanation";
import ImportanceOfExam from "../current-affairs/ImportanceForExam/ImportanceForExam";
import ExamFacts from "../current-affairs/ExamFacts/ExamFacts";
import QuickNotes from "../current-affairs/QuickNotes/QuickNotes";
import QuestionWarpper from "../CommonComponents/quiz-question/QuestionWarpper";

type PostType = {
  id: number;
  title: string;
  slug: string;
  topic: string;
  image: string;
  alt: string;
  summary: string;
  keywords: string;
  description: string;
  editorHtml: string;
  timeLimit: number;
  timeLimitPremium: number | null;
  timeToRead: number;
  toc: string;
};

function ParentComponent({
  post,
  editPostId,
}: {
  post?: PostType;
  editPostId?: number | null;
}) {
  const [postId, setPostId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("post");
  const hasPostId =
    postId !== null || (editPostId !== null && editPostId !== undefined);

  const tabs = [
    { id: "post", label: "Post Form" },
    { id: "questions", label: "Questions" },
    { id: "explanation", label: "Detailed Explanation" },
    { id: "importance", label: "Importance for Exam" },
    { id: "facts", label: "Exam Facts" },
    { id: "notes", label: "Quick Notes" },
    { id: "premium", label: "Premium Quiz" },
  ];

  useEffect(() => {
    if (postId !== null) {
      console.log("Parent got new postId:", postId);
    }
  }, [postId]);

  return (
    <section className="mx-auto w-full max-w-[1440px] p-4 sm:p-6">
      <div className="mb-5 flex flex-col items-center border-b border-slate-200 pb-5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {post ? "Edit Current Affairs" : "Create a Current Affairs"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add the post details, questions, and supporting study material.
        </p>

        <div
          className="mt-5 flex w-full justify-center gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Current affairs sections"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const isLocked = tab.id !== "post" && !hasPostId;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={isLocked}
                title={
                  isLocked
                    ? "Save the post first to unlock this section."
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
        {activeTab === "post" && <PostForm post={post} setPostId={setPostId} />}
        {activeTab === "questions" && (
          <QuestionWarpper
            id={postId ?? editPostId ?? null}
            apiPath="/api/en/current-affairs/admin/quiz"
          />
        )}
        {activeTab === "explanation" && (
          <DetailedExplanation postId={postId ?? editPostId ?? null} />
        )}
        {activeTab === "importance" && (
          <ImportanceOfExam postId={postId ?? editPostId ?? null} />
        )}
        {activeTab === "facts" && (
          <ExamFacts postId={postId ?? editPostId ?? null} />
        )}
        {activeTab === "notes" && (
          <QuickNotes postId={postId ?? editPostId ?? null} />
        )}
        {activeTab === "premium" && (
          <QuestionWarpper
            id={postId ?? editPostId ?? null}
            apiPath="/api/en/current-affairs/admin/premium/quiz"
          />
        )}
      </div>
    </section>
  );
}

// editId ? Number(editId) : postId

export default ParentComponent;
