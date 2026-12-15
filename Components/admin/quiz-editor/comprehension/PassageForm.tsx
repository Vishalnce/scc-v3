"use client";

import { useState } from "react";
import ComprehensionQuestionForm from "./ComprehensionQuestionForm";
import type { ComprehensionPassage } from "./ComprehensionWrapper";

type Props = {
  quizId: number | null;
  apiPath: string;
  passage?: ComprehensionPassage;
  passageNumber?: number;
  onSaved?: () => void;
  onDeleted?: () => void;
};

export default function PassageForm({
  quizId,
  apiPath,
  passage,
  passageNumber,
  onSaved,
  onDeleted,
}: Props) {
  const isEdit = Boolean(passage);

  const [passageText, setPassageText] = useState(
    passage?.passageText || ""
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(!isEdit);

  const [showQuestionForm, setShowQuestionForm] = useState(false);

  const savePassage = async () => {
    if (!passageText.trim()) {
      alert("Please enter the passage.");
      return;
    }

    try {
      setSaving(true);

      const url = passage
        ? `${apiPath}/passages/${passage.id}`
        : `${apiPath}/passages`;

      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizId,
          passageText: passageText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to save passage");
      }

      alert(
        passage
          ? "Passage updated successfully!"
          : "Passage created successfully!"
      );

      if (passage) {
        setEditing(false);
      } else {
        setPassageText("");
        setEditing(true);
      }

      if (onSaved) {
        onSaved();
      }
    } catch (error) {
      console.error("Save passage error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save passage"
      );
    } finally {
      setSaving(false);
    }
  };

  const deletePassage = async () => {
    if (!passage) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this passage?\n\nAll questions belonging to this passage will also be deleted."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `${apiPath}/passages/${passage.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Failed to delete passage");
      }

      alert("Passage deleted successfully!");

      if (onDeleted) {
        onDeleted();
      }
    } catch (error) {
      console.error("Delete passage error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete passage"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Passage Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <div>
          <h4 className="font-semibold text-gray-900">
            {passageNumber
              ? `Passage ${passageNumber}`
              : "New Passage"}
          </h4>

          {passage && (
            <p className="mt-1 text-xs text-gray-500">
              Passage ID: {passage.id}
            </p>
          )}
        </div>

        {passage && !editing && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={deletePassage}
              disabled={deleting}
              className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {/* Passage Body */}
      <div className="p-5">
        {editing ? (
          <>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Passage Text
            </label>

            <textarea
              value={passageText}
              onChange={(e) => setPassageText(e.target.value)}
              rows={10}
              placeholder="Enter English comprehension passage..."
              className="w-full resize-y rounded-md border border-gray-300 px-3 py-3 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
            />

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={savePassage}
                disabled={saving}
                className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : passage
                  ? "Update Passage"
                  : "Save Passage"}
              </button>

              {passage && (
                <button
                  type="button"
                  onClick={() => {
                    setPassageText(passage.passageText);
                    setEditing(false);
                  }}
                  disabled={saving}
                  className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="rounded-md bg-gray-50 p-4">
            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
              {passage?.passageText}
            </p>
          </div>
        )}

        {/* Questions */}
        {passage && (
          <div className="mt-8 border-t border-gray-200 pt-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h5 className="text-base font-semibold text-gray-900">
                  Questions
                </h5>

                <p className="mt-1 text-sm text-gray-500">
                  Multiple questions can belong to this passage.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowQuestionForm((previous) => !previous)
                }
                className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                {showQuestionForm
                  ? "Close Question Form"
                  : "+ Add Question"}
              </button>
            </div>

            {/* Add Question */}
            {showQuestionForm && (
              <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-5">
                <ComprehensionQuestionForm
                  passageId={passage.id}
                  apiPath={apiPath}
                  onSaved={() => {
                    setShowQuestionForm(false);

                    if (onSaved) {
                      onSaved();
                    }
                  }}
                  onCancel={() => setShowQuestionForm(false)}
                />
              </div>
            )}

            {/* Existing Questions */}
            {(!passage.questions || passage.questions.length === 0) ? (
              <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
                <p className="text-sm text-gray-500">
                  No questions added to this passage.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {(passage.questions || []).map((question, index) => (
                  <ComprehensionQuestionForm
                    key={question.id}
                    passageId={passage.id}
                    apiPath={apiPath}
                    question={question}
                    questionNumber={index + 1}
                    onSaved={onSaved}
                    onDeleted={onSaved}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
