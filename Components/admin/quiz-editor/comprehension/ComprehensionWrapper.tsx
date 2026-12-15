"use client";

import React, { useCallback, useEffect, useState } from "react";
import PassageForm from "./PassageForm";

export type ComprehensionOption = {
  label?: string;
  text?: string;
};

export type ComprehensionQuestion = {
  id: string;
  passageId: number;
  questionText: string;
  options: ComprehensionOption[];
  solution: string;
  correctOption: number;
  marksPositive: number;
  marksNegative: number;
  level: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ComprehensionPassage = {
  id: number;
  quizId: number;
  passageText: string;
  questions: ComprehensionQuestion[];
  createdAt?: string;
  updatedAt?: string;
};

type Props = {
  quizId: number | null;
  /** Base admin endpoint, e.g. `/api/en/comp/admin`. */
  apiPath: string;
  title?: string;
};

export default function ComprehensionWrapper({
  quizId,
  apiPath,
  title = "Comprehension",
}: Props) {
  const activeQuizId = quizId;
  const [passages, setPassages] = useState<ComprehensionPassage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPassages = useCallback(async () => {
    if (!activeQuizId) {
      setPassages([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${apiPath}/passages?quizId=${activeQuizId}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to fetch passages");
      }

      setPassages(data.passages || []);
    } catch (err) {
      console.error("Fetch comprehension passages error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load comprehension passages"
      );
    } finally {
      setLoading(false);
    }
  }, [activeQuizId, apiPath]);

  useEffect(() => {
    fetchPassages();
  }, [fetchPassages]);

  const handlePassageSaved = () => {
    fetchPassages();
  };

  const handlePassageDeleted = () => {
    fetchPassages();
  };

  if (!activeQuizId) {
    return (
      <div className="mt-8 rounded-lg border border-yellow-300 bg-yellow-50 p-5">
        <p className="font-medium text-yellow-800">
          Please save the quiz first.
        </p>

        <p className="mt-1 text-sm text-yellow-700">
          After the quiz is saved, you can add comprehension passages and
          questions.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {title}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add passages and multiple questions for each passage.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPassages}
          disabled={loading}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">{error}</p>

          <button
            type="button"
            onClick={fetchPassages}
            className="mt-2 text-sm font-medium text-red-800 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Add Passage */}
      <PassageForm
        key={`new-passage-${passages.length}`}
        quizId={activeQuizId}
        apiPath={apiPath}
        onSaved={handlePassageSaved}
      />

      {/* Existing Passages */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Passages
          </h3>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600">
            {passages.length} passage{passages.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading && passages.length === 0 ? (
          <div className="rounded-lg border bg-white p-8 text-center">
            <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-black" />

            <p className="mt-3 text-sm text-gray-500">
              Loading passages...
            </p>
          </div>
        ) : passages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
            <h4 className="font-medium text-gray-800">
              No comprehension passages yet
            </h4>

            <p className="mt-1 text-sm text-gray-500">
              Add your first passage above.
            </p>
          </div>
        ) : (
          passages.map((passage, index) => (
            <PassageForm
              key={passage.id}
              quizId={activeQuizId}
              apiPath={apiPath}
              passage={passage}
              passageNumber={index + 1}
              onSaved={handlePassageSaved}
              onDeleted={handlePassageDeleted}
            />
          ))
        )}
      </div>
    </div>
  );
}
