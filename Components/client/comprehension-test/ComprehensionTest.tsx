
"use client";

import { CiClock2 } from "react-icons/ci";
import {
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
} from "react-icons/md";
import type { QuizData, FlattenedQuestion } from "./types";

type Props = {
  quiz: QuizData;
  currentQuestion: FlattenedQuestion;
  currentIdx: number;
  totalQuestions: number;
  answers: Record<string, number | null>;
  timeRemaining: number;
  formatTimer: (seconds: number) => string;
  handleSubmitTest: () => void;
  handleSelectOption: (questionId: string, optIndex: number) => void;
  setCurrentIdx: (index: number | ((previous: number) => number)) => void;
  flatQuestions: FlattenedQuestion[];
  showSubmitModal: boolean;
  setShowSubmitModal: (show: boolean) => void;
};

export default function ComprehensionTest({
  quiz,
  currentQuestion,
  currentIdx,
  totalQuestions,
  answers,
  timeRemaining,
  formatTimer,
  handleSubmitTest,
  handleSelectOption,
  setCurrentIdx,
  flatQuestions,
  showSubmitModal,
  setShowSubmitModal,
}: Props) {
  const answeredCount = flatQuestions.filter(
    (question) =>
      answers[question.id] !== null &&
      answers[question.id] !== undefined
  ).length;

  const skippedCount = Math.max(0, totalQuestions - answeredCount);

  const isLastQuestion = currentIdx >= totalQuestions - 1;

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-gray-100 font-sans dark:bg-[#121212]">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#1e1e1e]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-3 py-3 sm:px-5 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-600 sm:text-xs">
              English Comprehension
            </span>

            <h1 className="mt-0.5 break-words text-sm font-bold leading-snug text-gray-900 dark:text-white sm:text-base">
              {quiz.title}
            </h1>
          </div>

          <div className="flex w-full items-center justify-between gap-2 md:w-auto md:justify-end md:gap-3">
            <div
              role="timer"
              aria-label={`Time remaining: ${formatTimer(timeRemaining)}`}
              className={`flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-mono text-sm font-bold sm:text-base ${
                timeRemaining < 120
                  ? "animate-pulse border border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200"
              }`}
            >
              <CiClock2 className="shrink-0 text-lg" />
              <span>{formatTimer(timeRemaining)}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="min-h-10 flex-1 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 sm:flex-none sm:text-sm"
            >
              Submit Test
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-4 p-3 sm:gap-5 sm:p-4 lg:grid-cols-2">
        <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#1e1e1e] lg:sticky lg:top-[100px] lg:max-h-[calc(100vh-120px)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-3 py-3 dark:border-gray-800 dark:bg-[#252525] sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-base" aria-hidden="true">
                📖
              </span>

              <h2 className="break-words text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                Passage {(currentQuestion.passageIndex ?? 0) + 1} of{" "}
                {quiz.comprehensionPassages?.length ?? 0}
              </h2>
            </div>

            <span className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[10px] text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 sm:text-xs">
              Read carefully
            </span>
          </div>

          <div className="min-h-[180px] max-h-[38vh] overflow-y-auto overscroll-contain p-4 text-sm leading-7 text-gray-800 selection:bg-teal-100 dark:text-gray-200 sm:p-5 sm:text-base sm:leading-8 lg:max-h-none lg:flex-1 lg:p-6">
            <div className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
              {currentQuestion.passageText}
            </div>
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-4">
          <div className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-[#1e1e1e] sm:p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 dark:border-gray-800">
              <span className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                Question {currentIdx + 1} of {totalQuestions}
              </span>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                <span className="font-semibold text-green-600 dark:text-green-400">
                  +{currentQuestion.marksPositive}
                </span>

                <span className="font-semibold text-red-500 dark:text-red-400">
                  -{currentQuestion.marksNegative}
                </span>

                <span className="text-gray-300 dark:text-gray-600">|</span>

                <span className="capitalize text-gray-500 dark:text-gray-400">
                  {currentQuestion.level}
                </span>
              </div>
            </div>

            <h3 className="mb-5 break-words text-base font-semibold leading-relaxed text-gray-900 dark:text-white sm:mb-6 sm:text-lg">
              {currentQuestion.questionText}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((option, optionIndex) => {
                const isSelected =
                  answers[currentQuestion.id] === optionIndex;

                return (
                  <button
                    key={optionIndex}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      handleSelectOption(currentQuestion.id, optionIndex)
                    }
                    className={`flex min-h-12 w-full min-w-0 items-start gap-3 rounded-xl border-2 p-3 text-left transition-all sm:p-4 ${
                      isSelected
                        ? "border-teal-600 bg-teal-50 ring-1 ring-teal-500 shadow-sm dark:bg-teal-950/30"
                        : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-[#252525] dark:hover:border-gray-600"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        isSelected
                          ? "bg-teal-600 text-white"
                          : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {String.fromCharCode(65 + optionIndex)}
                    </span>

                    <span className="min-w-0 flex-1 break-words text-sm leading-relaxed text-gray-800 dark:text-gray-200 sm:text-base [overflow-wrap:anywhere]">
                      {option.text}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((previous) => Math.max(0, previous - 1))
                }
                disabled={currentIdx === 0}
                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:px-4"
              >
                <MdKeyboardArrowLeft className="text-lg" />
                Previous
              </button>

              {answers[currentQuestion.id] !== null &&
                answers[currentQuestion.id] !== undefined && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectOption(
                        currentQuestion.id,
                        answers[currentQuestion.id]!
                      )
                    }
                    className="min-h-10 px-1 text-xs text-gray-500 underline decoration-gray-300 underline-offset-4 transition hover:text-red-600 sm:text-sm"
                  >
                    Clear Choice
                  </button>
                )}

              {isLastQuestion ? (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 sm:px-5"
                >
                  Submit Test
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((previous) =>
                      Math.min(totalQuestions - 1, previous + 1)
                    )
                  }
                  className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 sm:px-5"
                >
                  Next
                  <MdKeyboardArrowRight className="text-lg" />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-[#1e1e1e] sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-600 dark:text-gray-400 sm:text-sm">
              <span>Question Palette</span>
              <span className="text-teal-600 dark:text-teal-400">
                {answeredCount} / {totalQuestions} Answered
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {flatQuestions.map((question, index) => {
                const isAnswered =
                  answers[question.id] !== null &&
                  answers[question.id] !== undefined;
                const isCurrent = index === currentIdx;

                return (
                  <button
                    key={question.id}
                    type="button"
                    aria-label={`Go to question ${index + 1}`}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => setCurrentIdx(index)}
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition sm:size-10 ${
                      isCurrent
                        ? "ring-2 ring-teal-500 ring-offset-2 dark:ring-offset-[#1e1e1e]"
                        : ""
                    } ${
                      isAnswered
                        ? "bg-teal-600 text-white hover:bg-teal-700"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-test-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowSubmitModal(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#222]">
            <div className="border-b border-gray-200 px-4 py-5 dark:border-gray-700 sm:px-6">
              <h2
                id="submit-test-title"
                className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl"
              >
                Submit Test?
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                Review your progress before submitting your comprehension test.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 p-4 sm:grid-cols-4 sm:gap-3 sm:p-6">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center dark:border-gray-700 dark:bg-[#2b2b2b]">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Total
                </p>
                <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
                  {totalQuestions}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Attempted
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
                  {answeredCount}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center dark:border-amber-900 dark:bg-amber-950/30">
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Skipped
                </p>
                <p className="mt-1 text-xl font-bold text-amber-700 dark:text-amber-300">
                  {skippedCount}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-center dark:border-blue-900 dark:bg-blue-950/30">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Time left
                </p>
                <p className="mt-1 text-xl font-bold text-blue-700 dark:text-blue-300">
                  {formatTimer(timeRemaining)}
                </p>
              </div>
            </div>

            {skippedCount > 0 && (
              <p className="mx-4 mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:bg-amber-950/30 dark:text-amber-200 sm:mx-6 sm:text-sm">
                You still have unanswered questions. You can continue the test
                or submit now.
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:justify-end sm:p-5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="min-h-11 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Continue Test
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  handleSubmitTest();
                }}
                className="min-h-11 rounded-lg bg-[#F89716] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e5860d]"
              >
                Submit Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
