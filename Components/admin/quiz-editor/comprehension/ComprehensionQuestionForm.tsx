"use client";

import { useState } from "react";
import type {
  ComprehensionOption,
  ComprehensionQuestion,
} from "./EnglishComprehensionWrapper";

type Props = {
  passageId: number;
  question?: ComprehensionQuestion;
  questionNumber?: number;
  onSaved?: () => void;
  onDeleted?: () => void;
  onCancel?: () => void;
};

export default function ComprehensionQuestionForm({
  passageId,
  question,
  questionNumber,
  onSaved,
  onDeleted,
  onCancel,
}: Props) {
  const isEdit = Boolean(question);

  const [questionText, setQuestionText] = useState(
    question?.questionText || ""
  );

  const [options, setOptions] = useState<ComprehensionOption[]>(
    question?.options?.length === 4
      ? (question.options as any[]).map((opt) => ({
          label: opt.label ?? opt.text ?? "",
          text: opt.text ?? opt.label ?? "",
        }))
      : [
          { label: "", text: "" },
          { label: "", text: "" },
          { label: "", text: "" },
          { label: "", text: "" },
        ]
  );

  const [correctOption, setCorrectOption] = useState(
    question?.correctOption ?? 0
  );

  const [solution, setSolution] = useState(
    question?.solution || ""
  );

  const [marksPositive, setMarksPositive] = useState(
    question?.marksPositive ?? 1
  );

  const [marksNegative, setMarksNegative] = useState(
    question?.marksNegative ?? 0
  );

  const [level, setLevel] = useState(
    question?.level || "Easy"
  );

  const [editing, setEditing] = useState(!isEdit);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const updateOption = (index: number, value: string) => {
    setOptions((previous) =>
      previous.map((option, optionIndex) =>
        optionIndex === index
          ? { ...option, label: value, text: value }
          : option
      )
    );
  };

  const saveQuestion = async () => {
    if (!questionText.trim()) {
      alert("Please enter the question.");
      return;
    }

    if (options.length !== 4) {
      alert("Exactly 4 options are required.");
      return;
    }

    const emptyOption = options.some(
      (option) => !(option.label || option.text || "").trim()
    );

    if (emptyOption) {
      alert("Please fill all 4 options.");
      return;
    }

    if (!solution.trim()) {
      alert("Please enter the solution.");
      return;
    }

    if (!level.trim()) {
      alert("Please select a level.");
      return;
    }

    if (correctOption < 0 || correctOption > 3) {
      alert("Invalid correct option.");
      return;
    }

    if (
      Number.isNaN(Number(marksPositive)) ||
      Number(marksPositive) < 0
    ) {
      alert("Positive marks must be 0 or greater.");
      return;
    }

    if (
      Number.isNaN(Number(marksNegative)) ||
      Number(marksNegative) < 0
    ) {
      alert("Negative marks must be 0 or greater.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        passageId,
        questionText: questionText.trim(),

        options: options.map((option) => ({
          text: (option.text || option.label || "").trim(),
          label: (option.label || option.text || "").trim(),
        })),

        solution: solution.trim(),

        correctOption: Number(correctOption),

        marksPositive: Number(marksPositive),

        marksNegative: Number(marksNegative),

        level: level.trim(),
      };

      const url = question
        ? `/api/en/comp/admin/question/${question.id}`
        : "/api/en/comp/admin/question";

      const method = question ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to save question"
        );
      }

      alert(
        question
          ? "Question updated successfully!"
          : "Question created successfully!"
      );

      setEditing(false);

      if (onSaved) {
        onSaved();
      }
    } catch (error) {
      console.error("Save comprehension question error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save question"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteQuestion = async () => {
    if (!question) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `/api/en/comp/admin/question/${question.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to delete question"
        );
      }

      alert("Question deleted successfully!");

      if (onDeleted) {
        onDeleted();
      }
    } catch (error) {
      console.error(
        "Delete comprehension question error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete question"
      );
    } finally {
      setDeleting(false);
    }
  };

  /*
   * EDIT / VIEW MODE
   */
  if (question && !editing) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h6 className="font-semibold text-gray-900">
              Question {questionNumber}
            </h6>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
              {questionText}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={deleteQuestion}
              disabled={deleting}
              className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {options.map((option, index) => (
            <div
              key={index}
              className={`rounded-md border p-3 ${
                correctOption === index
                  ? "border-green-400 bg-green-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex gap-2">
                <span className="font-semibold">
                  {String.fromCharCode(65 + index)}.
                </span>

                <span className="text-sm">
                  {option.label || option.text}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Question metadata */}
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-4">
          <div>
            <span className="font-medium">Correct:</span>{" "}
            {String.fromCharCode(65 + correctOption)}
          </div>

          <div>
            <span className="font-medium">Positive:</span>{" "}
            {marksPositive}
          </div>

          <div>
            <span className="font-medium">Negative:</span>{" "}
            {marksNegative}
          </div>

          <div>
            <span className="font-medium">Level:</span>{" "}
            {level}
          </div>
        </div>

        {/* Solution */}
        <div className="mt-4 rounded-md bg-gray-50 p-3">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Solution
          </p>

          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700">
            {solution}
          </p>
        </div>
      </div>
    );
  }

  /*
   * CREATE / EDIT MODE
   */
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-5">
      <div className="mb-5">
        <h6 className="font-semibold text-gray-900">
          {isEdit
            ? `Edit Question ${questionNumber}`
            : "Add Question"}
        </h6>
      </div>

      {/* Question */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Question
        </label>

        <textarea
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          rows={4}
          placeholder="Enter comprehension question..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
        />
      </div>

      {/* Options */}
      <div className="mt-5">
        <label className="mb-3 block text-sm font-medium text-gray-700">
          Options
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          {options.map((option, index) => (
            <div key={index}>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                Option {String.fromCharCode(65 + index)}
              </label>

              <input
                type="text"
                value={option.label || option.text || ""}
                onChange={(e) =>
                  updateOption(index, e.target.value)
                }
                placeholder={`Option ${String.fromCharCode(
                  65 + index
                )}`}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Correct option */}
      <div className="mt-5">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Correct Option
        </label>

        <select
          value={correctOption}
          onChange={(e) =>
            setCorrectOption(Number(e.target.value))
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black md:w-64"
        >
          <option value={0}>A</option>
          <option value={1}>B</option>
          <option value={2}>C</option>
          <option value={3}>D</option>
        </select>
      </div>

      {/* Solution */}
      <div className="mt-5">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Solution
        </label>

        <textarea
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          rows={4}
          placeholder="Enter solution/explanation..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black focus:ring-1 focus:ring-black"
        />
      </div>

      {/* Marks + Level */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Positive Marks
          </label>

          <input
            type="number"
            min="0"
            step="0.25"
            value={marksPositive}
            onChange={(e) =>
              setMarksPositive(Number(e.target.value))
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Negative Marks
          </label>

          <input
            type="number"
            min="0"
            step="0.25"
            value={marksNegative}
            onChange={(e) =>
              setMarksNegative(Number(e.target.value))
            }
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Level
          </label>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={saveQuestion}
          disabled={saving}
          className="rounded-md bg-black px-5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving
            ? "Saving..."
            : question
            ? "Update Question"
            : "Save Question"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
        )}

        {question && (
          <button
            type="button"
            onClick={() => setEditing(false)}
            disabled={saving}
            className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}