"use client";

import { useState } from "react";
import QuizForm, { PostFormQuizProps } from "./QuizForm";
import QuestionWarpper from "../CommonComponents/quiz-question/QuestionWarpper";
import ComprehensionWrapper from "./comprehension/ComprehensionWrapper";

type Tab = "form" | "basic" | "premium";
type QuizType = NonNullable<PostFormQuizProps["type"]>;

export default function QuizWrapper({
  post,
  editId,
}: {
  post?: PostFormQuizProps;
  editId?: number;
}) {
  const [quizId, setQuizId] = useState<number | null>(editId ?? null);
  const [hasBasic, setHasBasic] = useState(post?.hasBasic ?? true);
  const [hasPremium, setHasPremium] = useState(post?.hasPremium ?? false);
  const [basicType, setBasicType] = useState<QuizType>(
    post?.basicType ?? post?.type ?? "quiz"
  );
  const [premiumType, setPremiumType] = useState<QuizType>(
    post?.premiumType ?? "quiz"
  );
  const [activeTab, setActiveTab] = useState<Tab>("form");

  const handleQuizCreated = (id: number) => {
    setQuizId(id);
    setActiveTab("basic");
  };

  const handleQuizConfig = ({
    hasBasic: nextHasBasic,
    hasPremium: nextHasPremium,
    basicType: nextBasicType,
    premiumType: nextPremiumType,
  }: Pick<
    PostFormQuizProps,
    "hasBasic" | "hasPremium" | "basicType" | "premiumType"
  >) => {
    setHasBasic(Boolean(nextHasBasic));
    setHasPremium(Boolean(nextHasPremium));
    setBasicType(nextBasicType ?? "quiz");
    setPremiumType(nextPremiumType ?? "quiz");

    if (!nextHasBasic && nextHasPremium) {
      setActiveTab("premium");
    } else if (!nextHasBasic && !nextHasPremium) {
      setActiveTab("form");
    }
  };

  const renderTierEditor = (tier: "Basic" | "Premium", type: QuizType) => {
    // Premium handlers live under Premium/Basic in the current route tree.
    // Keep the UI label as "Premium" while targeting the actual API path.
    const routeTier = tier === "Premium" ? "Premium/Basic" : "Basic";

    return type === "comprehension" ? (
      <ComprehensionWrapper
        quizId={quizId}
        apiPath={`/api/en/quiz/admin/${routeTier}/comprehension`}
        title={`${tier} Comprehension`}
      />
    ) : (
      <QuestionWarpper
        id={quizId}
        apiPath={`/api/en/quiz/admin/${routeTier}/question/admin`}
      />
    );
  };

  return (
    <div className="max-w-[90%] mx-auto p-4">
      <div className="flex border-b border-gray-200 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("form")}
          className={`px-5 py-3 font-semibold border-b-2 transition ${
            activeTab === "form"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Form
        </button>

        <button
          type="button"
          disabled={!quizId || !hasBasic}
          onClick={() => setActiveTab("basic")}
          className={`px-5 py-3 font-semibold border-b-2 transition ${
            activeTab === "basic"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          } ${!quizId || !hasBasic ? "cursor-not-allowed text-gray-300 hover:text-gray-300" : ""}`}
        >
          Basic {!quizId && "(save quiz first)"}
        </button>

        <button
          type="button"
          disabled={!quizId || !hasPremium}
          onClick={() => setActiveTab("premium")}
          className={`px-5 py-3 font-semibold border-b-2 transition ${
            activeTab === "premium"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          } ${!quizId || !hasPremium ? "cursor-not-allowed text-gray-300 hover:text-gray-300" : ""}`}
        >
          Premium {!quizId && "(save quiz first)"}
        </button>
      </div>

      {activeTab === "form" ? (
        <QuizForm
          post={post}
          editId={editId}
          setQuizId={handleQuizCreated}
          setQuizConfig={handleQuizConfig}
        />
      ) : activeTab === "basic" ? (
        renderTierEditor("Basic", basicType)
      ) : (
        renderTierEditor("Premium", premiumType)
      )}
    </div>
  );
}
