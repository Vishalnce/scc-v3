"use client";

import { useState } from "react";
import QuestionWarpper from "@/Components/admin/CommonComponents/quiz-question/QuestionWarpper";
import PostForm from "./PostForm";

export default function ParentComponent({
  editId,
}: {
  editId?: number | null;
}) {
  const [quizManagerId, setQuizManagerId] = useState<number | null>(
    editId ?? null,
  );
  const [activeTab, setActiveTab] = useState<"details" | "basic" | "premium">(
    "details",
  );

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-6 p-4 sm:p-6">
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Quiz editor sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "details"}
          onClick={() => setActiveTab("details")}
          className="rounded border px-4 py-2 text-sm font-medium"
        >
          Quiz details
        </button>
        {(["basic", "premium"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            disabled={!quizManagerId}
            title={!quizManagerId ? "Save quiz details first." : undefined}
            onClick={() => setActiveTab(tab)}
            className="rounded border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            {tab === "basic" ? "Basic questions" : "Premium questions"}
          </button>
        ))}
      </div>

      {activeTab === "details" && (
        <PostForm
          apiPath="/api/en/current-affairs-quiz/admin"
          editId={editId}
          onSaved={setQuizManagerId}
        />
      )}
      {activeTab === "basic" && quizManagerId && (
        <QuestionWarpper
          id={quizManagerId}
          apiPath="/api/en/current-affairs-quiz/admin/quiz/Basic"
        />
      )}
      {activeTab === "premium" && quizManagerId && (
        <QuestionWarpper
          id={quizManagerId}
          apiPath="/api/en/current-affairs-quiz/admin/quiz/Premium"
        />
      )}
    </section>
  );
}
