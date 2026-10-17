"use client";

import type { QuizData, FlattenedQuestion } from "./types";

type Evaluation = {
  totalMarks: number;
  earnedMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracy: number;
};

type Props = {
  quiz: QuizData;
  handleRestart: () => void;
  evaluation: Evaluation;
  timeTaken: number;
  formatTimer: (seconds: number) => string;
  flatQuestions: FlattenedQuestion[];
  answers: Record<string, number | null>;
};

const primary = "#047077";

export default function ComprehensionResult({
  quiz,
  handleRestart,
  evaluation,
  timeTaken,
  formatTimer,
  flatQuestions,
  answers,
}: Props) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-gray-50 px-3 py-4 dark:bg-black sm:px-5 sm:py-6 lg:px-6 lg:py-8">
      <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
        {/* Result summary */}
        <section className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-[0_0_9px_rgba(0,0,0,0.12)] dark:bg-[#1e1e1e]">
          {/* Header */}
          <div className="flex min-w-0 flex-col gap-4 border-b border-gray-100 p-4 dark:border-gray-700 sm:p-6 md:flex-row md:items-center md:justify-between lg:p-7">
            <div className="min-w-0 flex-1">
              <p
                className="mb-1 text-xs font-bold uppercase tracking-wider"
                style={{ color: primary }}
              >
                Test Result
              </p>

              <h1 className="break-words text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                {quiz.title}
              </h1>

              <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Your performance summary and detailed answer review
              </p>
            </div>

            <button
              type="button"
              onClick={handleRestart}
              className="w-full shrink-0 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 active:scale-[0.98] md:w-auto"
              style={{ backgroundColor: primary }}
            >
              Retake Test
            </button>
          </div>

          {/* Score cards */}
          <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-5 lg:grid-cols-4 lg:p-6">
            <MetricCard
              label="Score"
              value={evaluation.earnedMarks}
              detail={`/ ${evaluation.totalMarks}`}
              border="border-[#24B3CB]"
              background="bg-[#E9F3FF] dark:bg-[#163038]"
              color="text-[#24B3CB]"
            />

            <MetricCard
              label="Correct"
              value={evaluation.correctCount}
              border="border-[#11C352]"
              background="bg-[#EBFFE4] dark:bg-[#173323]"
              color="text-[#11C352]"
            />

            <MetricCard
              label="Incorrect"
              value={evaluation.incorrectCount}
              border="border-[#F14343]"
              background="bg-[#FDE9E9] dark:bg-[#351f1f]"
              color="text-[#F14343]"
            />

            <MetricCard
              label="Accuracy"
              value={`${evaluation.accuracy}%`}
              border="border-[#D63895]"
              background="bg-[#FFE5F4] dark:bg-[#351d2c]"
              color="text-[#D63895]"
            />
          </div>

          {/* Test information */}
          <div className="grid grid-cols-1 gap-3 border-t border-gray-100 px-4 py-4 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-300 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-7">
            <p>
              Time taken:{" "}
              <strong className="text-gray-900 dark:text-white">
                {formatTimer(timeTaken)}
              </strong>
            </p>

            <p>
              Unattempted:{" "}
              <strong className="text-gray-900 dark:text-white">
                {evaluation.unattemptedCount}
              </strong>
            </p>

            <p>
              Attempted:{" "}
              <strong className="text-gray-900 dark:text-white">
                {evaluation.correctCount + evaluation.incorrectCount} /{" "}
                {flatQuestions.length}
              </strong>
            </p>
          </div>
        </section>

        {/* Detailed answer review */}
        <section className="min-w-0 space-y-4 sm:space-y-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
            Detailed Solutions
          </h2>

          {flatQuestions.map((q, idx) => {
            const userAns = answers[q.id];

            const correctIdx =
              q.correctOption >= 0 && q.correctOption <= 3
                ? q.correctOption
                : q.correctOption - 1;

            const isCorrect = userAns === correctIdx;
            const isUnattempted = userAns == null;

            const selectedOption =
              userAns == null ? null : q.options[userAns];

            const correctOption = q.options[correctIdx];

            return (
              <article
                key={q.id}
                className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-[#1e1e1e]"
              >
                {/* Question header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 dark:border-gray-700 sm:px-4">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white sm:text-base">
                    Question {idx + 1}
                  </h3>

                  <span
                    className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold sm:px-3 ${
                      isCorrect
                        ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                        : isUnattempted
                          ? "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                    }`}
                  >
                    {isCorrect
                      ? "Correct"
                      : isUnattempted
                        ? "Not Attempted"
                        : "Incorrect"}
                  </span>
                </div>

                {/* Comprehension and answer review */}
                <div className="grid min-w-0 grid-cols-1 md:grid-cols-2">
                  {/* Left: Comprehension and question */}
                  <div className="min-w-0 space-y-4 border-b border-gray-200 p-3 dark:border-gray-700 sm:p-4 md:border-b-0 md:border-r">
                    <div className="min-w-0">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#047077]">
                        Comprehension
                      </p>

                      <div className="max-h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-sm leading-7 text-gray-700 dark:bg-[#252525] dark:text-gray-300 sm:p-4">
                        {q.passageText}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#047077]">
                        Question {idx + 1}
                      </p>

                      <p className="break-words text-sm font-medium leading-6 text-gray-900 dark:text-white">
                        {q.questionText}
                      </p>
                    </div>
                  </div>

                  {/* Right: Answers and options */}
                  <div className="min-w-0 space-y-4 p-3 sm:p-4">
                    {/* Your answer */}
                    <div className="min-w-0">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Your Answer
                      </p>

                      <div
                        className={`min-w-0 rounded-lg border p-3 ${
                          isUnattempted
                            ? "border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-[#252525]"
                            : isCorrect
                              ? "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
                              : "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
                        }`}
                      >
                        {selectedOption ? (
                          <div className="flex min-w-0 items-start gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                                isCorrect ? "bg-green-600" : "bg-red-600"
                              }`}
                            >
                              {String.fromCharCode(65 + userAns!)}
                            </span>

                            <p className="min-w-0 flex-1 break-words pt-1 text-sm leading-6 text-gray-800 dark:text-gray-200">
                              {selectedOption.text}
                            </p>
                          </div>
                        ) : (
                          <p className="break-words text-sm leading-6 text-gray-500 dark:text-gray-400">
                            You did not attempt this question.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Correct answer */}
                    <div className="min-w-0">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-green-700 dark:text-green-400">
                        Correct Answer
                      </p>

                      <div className="min-w-0 rounded-lg border border-green-300 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/20">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">
                            {String.fromCharCode(65 + correctIdx)}
                          </span>

                          <p className="min-w-0 flex-1 break-words pt-1 text-sm leading-6 text-gray-800 dark:text-gray-200">
                            {correctOption?.text ??
                              "Correct answer unavailable"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* All options */}
                    <div className="min-w-0">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        All Options
                      </p>

                      <div className="space-y-2">
                        {q.options.map((option, optionIdx) => {
                          const optionIsCorrect = optionIdx === correctIdx;
                          const optionIsSelected = optionIdx === userAns;

                          return (
                            <div
                              key={optionIdx}
                              className={`flex min-w-0 flex-wrap items-start gap-2 rounded-lg border p-3 sm:gap-3 ${
                                optionIsCorrect
                                  ? "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
                                  : optionIsSelected
                                    ? "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
                                    : "border-gray-200 dark:border-gray-700"
                              }`}
                            >
                              <span className="shrink-0 text-sm font-bold text-gray-500 dark:text-gray-400">
                                {String.fromCharCode(65 + optionIdx)}.
                              </span>

                              <p className="min-w-0 flex-1 break-words text-sm leading-6 text-gray-700 dark:text-gray-300">
                                {option.text}
                              </p>

                              {optionIsCorrect && (
                                <span className="shrink-0 text-xs font-semibold text-green-700 dark:text-green-400">
                                  Correct
                                </span>
                              )}

                              {optionIsSelected && !optionIsCorrect && (
                                <span className="shrink-0 text-xs font-semibold text-red-700 dark:text-red-400">
                                  Selected
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Solution and explanation */}
                {q.solution && (
                  <div className="border-t border-gray-200 bg-[#E9F3FF] p-3 dark:border-gray-700 dark:bg-[#163038] sm:p-5">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="shrink-0 text-lg">💡</span>

                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#047077] sm:text-sm">
                        Solution &amp; Explanation
                      </h4>
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700 dark:text-gray-200">
                      {q.solution}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {/* Retake button */}
        <div className="flex justify-center pb-4">
          <button
            type="button"
            onClick={handleRestart}
            className="w-full rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98] sm:w-auto sm:min-w-40"
            style={{ backgroundColor: primary }}
          >
            Retake Test
          </button>
        </div>
      </div>
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: string | number;
  detail?: string;
  border: string;
  background: string;
  color: string;
};

function MetricCard({
  label,
  value,
  detail,
  border,
  background,
  color,
}: MetricCardProps) {
  return (
    <div
      className={`min-w-0 rounded-xl border-2 ${border} ${background} p-3 text-center sm:p-4`}
    >
      <p className="flex flex-wrap items-baseline justify-center gap-x-1 text-xl font-semibold sm:text-3xl">
        <span className={`${color} break-words`}>{value}</span>

        {detail && (
          <span className={`text-xs font-medium ${color}`}>{detail}</span>
        )}
      </p>

      <p className="mt-1 break-words text-xs font-medium text-gray-700 dark:text-gray-200 sm:text-sm">
        {label}
      </p>
    </div>
  );
}