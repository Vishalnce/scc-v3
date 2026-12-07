"use client";

import { useState } from "react";
import QuizForm, { PostFormQuizProps } from "./QuizForm";
import QuestionWarpper from "../common-component/quiz-question/QuestionWarpper";
import EnglishComprehensionWrapper from "./comprehension/EnglishComprehensionWrapper";

type Tab = "quiz" | "content";
type QuizType = NonNullable<PostFormQuizProps["type"]>;

export default function QuizWrapper({
  post,
  editId,
}: {
  post?: PostFormQuizProps;
  editId?: number;
}) {
  const [quizId, setQuizId] = useState<number | null>(editId ?? null);
  const [quizType, setQuizType] = useState<QuizType>(post?.type || "quiz");
  const [activeTab, setActiveTab] = useState<Tab>("quiz");

  const handleQuizCreated = (id: number) => {
    setQuizId(id);
    setActiveTab("content");
  };

  const contentTabLabel =
    quizType === "comprehension" ? "Comprehension" : "Questions";

  return (
    <div className="max-w-[90%] mx-auto p-4">
      <div className="flex border-b border-gray-200 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("quiz")}
          className={`px-5 py-3 font-semibold border-b-2 transition ${
            activeTab === "quiz"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Quiz Form
        </button>

        <button
          type="button"
          disabled={!quizId}
          onClick={() => setActiveTab("content")}
          className={`px-5 py-3 font-semibold border-b-2 transition ${
            activeTab === "content"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          } ${!quizId ? "cursor-not-allowed text-gray-300 hover:text-gray-300" : ""}`}
        >
          {contentTabLabel} {!quizId && "(save quiz first)"}
        </button>
      </div>

      {activeTab === "quiz" ? (
        <QuizForm
          post={post}
          editId={editId}
          setQuizId={handleQuizCreated}
          setQuizType={setQuizType}
        />
      ) : quizType === "comprehension" ? (
        <EnglishComprehensionWrapper id={quizId} quizId={quizId} />
      ) : (
        <QuestionWarpper id={quizId} apiPath="/api/en/question/admin" />
      )}
    </div>
  );
}
