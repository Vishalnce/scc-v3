"use client";

import Image from "next/image";
import {
  FaRegCheckCircle,
  FaRegClock,
  FaRegThumbsUp,
  FaShareAlt,
} from "react-icons/fa";
import { IoCheckmarkDone } from "react-icons/io5";
import { TbTargetArrow } from "react-icons/tb";
import { BsGraphUpArrow } from "react-icons/bs";
import { GoDotFill } from "react-icons/go";
import { LuClock3, LuPlay, LuBookOpen } from "react-icons/lu";
import { CgDanger } from "react-icons/cg";
import type { QuizData, FlattenedQuestion } from "./types";

type Props = {
  quiz: QuizData;
  flatQuestions: FlattenedQuestion[];
  totalQuestions: number;
  setStage: (stage: "intro" | "test" | "result") => void;
  handleShare: () => void | Promise<void>;
  copied: boolean;
  posMarks: number;
  negMarks: number;
};

export default function ComprehensionIntro({
  quiz,
  flatQuestions,
  totalQuestions,
  setStage,
  handleShare,
  copied,
  posMarks,
  negMarks,
}: Props) {
  return (
    <div className="min-h-screen bg-white py-6 font-sans dark:bg-[#1f1f1f] md:py-8">
      <div className="mx-auto w-[92%] max-w-[1400px] space-y-6 sm:w-[90%] md:space-y-8">
        {/* HERO HEADER */}
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#289AA2] to-[#8CD6DB] pb-6 shadow-sm md:rounded-3xl md:pb-8">
          <div className="flex flex-col items-center justify-between gap-6 px-5 pt-6 sm:px-8 md:flex-row md:px-12 md:pt-10">
            {/* Text Information */}
            <div className="flex w-full min-w-0 flex-col items-start gap-4 md:w-[70%] md:gap-5">
              {/* Badges / Tags */}
              <div className="flex w-full flex-wrap items-center gap-2">
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-xl bg-[#F4F4FC] px-3 py-1.5 text-xs font-semibold text-gray-800 sm:text-sm">
                  <GoDotFill className="shrink-0 animate-pulse text-base text-emerald-500" />
                  Live Test
                </span>

                
                <span className="max-w-full break-words rounded-xl bg-white/20 px-3 py-1.5 text-xs font-medium capitalize text-white backdrop-blur-sm sm:text-sm">
                  {quiz.subject || "English"}
                </span>

                <span className="max-w-full break-words rounded-xl bg-white/20 px-3 py-1.5 text-xs font-medium capitalize text-white backdrop-blur-sm sm:text-sm">
                  {quiz.category || "SSC CGL / CHSL"}
                </span>


             
              </div>

              {/* Main Title */}
              <h1 className="w-full break-words text-2xl font-bold leading-tight text-white [overflow-wrap:anywhere] sm:text-3xl md:text-4xl">
                {quiz.title}
              </h1>

              {/* Description */}
              <p className="max-w-3xl break-words text-sm leading-relaxed text-white/95 sm:text-base md:text-lg">
                {quiz.description ||
                  "Master Reading Comprehension with passage analysis, contextual vocabulary, and question-solving accuracy designed for competitive SSC exams."}
              </p>

              {/* Quick Highlight Pills: 2 columns on mobile, 3 on larger screens */}
              <div className="grid w-full min-w-0 grid-cols-2 gap-2.5 pt-1 text-xs font-medium sm:gap-3 sm:text-sm md:grid-cols-3">
                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-white/15 px-2 py-2 text-white sm:px-3">
                  <LuBookOpen className="size-4 shrink-0" />
                  <span className="min-w-0 break-words">
                    {quiz.comprehensionPassages?.length || 0} Passages
                  </span>
                </div>

                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-white/15 px-2 py-2 text-white sm:px-3">
                  <TbTargetArrow className="size-4 shrink-0" />
                  <span className="min-w-0 break-words">
                    {totalQuestions} Questions
                  </span>
                </div>

                <div className="flex min-w-0 items-center gap-2 rounded-lg bg-white/15 px-2 py-2 text-white sm:px-3">
                  <LuClock3 className="size-4 shrink-0" />
                  <span className="min-w-0 break-words">
                    {quiz.timeLimit || 15} Mins
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="hidden w-[25%] items-end justify-center self-end md:flex">
              <Image
                src="/ui/client/quiz/quizgirl1.png"
                width={280}
                height={280}
                alt="Comprehension Test"
                className="h-auto max-h-[260px] w-full select-none object-contain drop-shadow-lg"
                priority
              />
            </div>
          </div>
        </header>

        {/* OVERVIEW METRICS */}
        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#DADADA] bg-white p-4 shadow-xs transition-all hover:border-[#289AA2]/50 dark:border-[#3a3a3a] dark:bg-[#252525] sm:p-5">
            <div className="shrink-0 rounded-xl bg-[#E9F3FF] p-3 text-[#24B3CB] dark:bg-blue-950/40">
              <LuBookOpen className="size-5 sm:size-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Passages
              </p>
              <p className="mt-0.5 text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                {quiz.comprehensionPassages?.length || 0}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#DADADA] bg-white p-4 shadow-xs transition-all hover:border-[#289AA2]/50 dark:border-[#3a3a3a] dark:bg-[#252525] sm:p-5">
            <div className="shrink-0 rounded-xl bg-[#EBFFE4] p-3 text-[#11C352] dark:bg-emerald-950/40">
              <TbTargetArrow className="size-5 sm:size-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Total MCQs
              </p>
              <p className="mt-0.5 text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                {totalQuestions}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#DADADA] bg-white p-4 shadow-xs transition-all hover:border-[#289AA2]/50 dark:border-[#3a3a3a] dark:bg-[#252525] sm:p-5">
            <div className="shrink-0 rounded-xl bg-[#F3E6FF] p-3 text-[#9F38D6] dark:bg-purple-950/40">
              <FaRegClock className="size-5 sm:size-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Duration
              </p>
              <p className="mt-0.5 text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                {quiz.timeLimit || 15} Mins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#DADADA] bg-white p-4 shadow-xs transition-all hover:border-[#289AA2]/50 dark:border-[#3a3a3a] dark:bg-[#252525] sm:p-5">
            <div className="shrink-0 rounded-xl bg-[#FDE9E9] p-3 text-[#F14343] dark:bg-rose-950/40">
              <BsGraphUpArrow className="size-5 sm:size-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Marking
              </p>
              <p className="mt-0.5 break-words text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                +{posMarks} / -{negMarks}
              </p>
            </div>
          </div>
        </div>

        {/* INSTRUCTIONS SECTION */}
        <section className="w-full overflow-hidden rounded-2xl border border-[#DADADA] bg-white text-gray-900 shadow-xs dark:border-[#3a3a3a] dark:bg-[#1f1f1f] dark:text-white">
          <div className="px-5 py-6 sm:px-8 md:px-10 md:py-8">
            {/* Heading */}
            <div className="mb-6 sm:mb-8">
              <h2 className="font-montserrat text-xl font-semibold sm:text-2xl">
                Test Instructions &amp; Guidelines
              </h2>
              <p className="mt-1 text-xs text-[#6F6F6F] dark:text-gray-300 sm:text-sm">
                Please read the instructions carefully before starting the
                comprehension test.
              </p>
            </div>

            {/* Instruction Items */}
            <div className="flex flex-col gap-5 sm:gap-6">
              {/* 1. Passage Layout */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#E9F3FF] p-2.5 dark:bg-blue-900/40 sm:p-3.5">
                  <LuBookOpen className="size-4 text-[#24B3CB] sm:size-5 md:size-6" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold sm:text-base">
                    Passage &amp; Split Screen Layout
                  </p>
                  <p className="text-xs leading-relaxed text-[#6F6F6F] dark:text-gray-300 sm:text-sm">
                    Each comprehension passage stays visible alongside its
                    respective questions. You can read, scroll the passage, and
                    solve questions without leaving the screen.
                  </p>
                </div>
              </div>

              {/* 2. Marking System */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#EBFFE4] p-2.5 dark:bg-emerald-900/40 sm:p-3.5">
                  <FaRegCheckCircle className="size-4 text-[#11C352] sm:size-5 md:size-6" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold sm:text-base">
                    Marking &amp; Negative Marks
                  </p>
                  <p className="text-xs leading-relaxed text-[#6F6F6F] dark:text-gray-300 sm:text-sm">
                    Each correct answer earns you{" "}
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      +{posMarks} marks
                    </span>
                    , while incorrect answers deduct{" "}
                    <span className="font-medium text-rose-600 dark:text-rose-400">
                      -{negMarks} marks
                    </span>
                    . Unattempted questions carry 0 marks.
                  </p>
                </div>
              </div>

              {/* 3. Time Management */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#F3E6FF] p-2.5 dark:bg-purple-900/40 sm:p-3.5">
                  <FaRegClock className="size-4 text-[#9F38D6] sm:size-5 md:size-6" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold sm:text-base">
                    Time Management &amp; Auto-Submit
                  </p>
                  <p className="text-xs leading-relaxed text-[#6F6F6F] dark:text-gray-300 sm:text-sm">
                    You have a fixed duration of{" "}
                    <span className="font-medium text-gray-900 dark:text-white">
                      {quiz.timeLimit || 15} minutes
                    </span>
                    . The timer ticks at the top and will turn red in the final
                    minute. The test will automatically submit when time
                    elapses.
                  </p>
                </div>
              </div>

              {/* 4. Navigation & Question Palette */}
              <div className="flex items-start gap-3.5 sm:gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#FDE9E9] p-2.5 dark:bg-rose-900/40 sm:p-3.5">
                  <FaRegThumbsUp className="size-4 text-[#F14343] sm:size-5 md:size-6" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold sm:text-base">
                    Navigation &amp; Instant Result
                  </p>
                  <p className="text-xs leading-relaxed text-[#6F6F6F] dark:text-gray-300 sm:text-sm">
                    Use the Next / Previous buttons or click question numbers
                    in the palette to jump directly to any question. Click
                    &quot;Submit Test&quot; when done to review detailed
                    solutions, explanations, and accuracy.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex w-full flex-col items-center justify-between gap-3.5 pt-7 sm:flex-row sm:gap-4 sm:pt-8">
              <button
                type="button"
                onClick={handleShare}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#047077] py-3 text-sm font-semibold text-[#047077] transition hover:bg-[#047077]/5 dark:border-[#047077] dark:text-[#5fd1d7] dark:hover:bg-[#047077]/15 sm:w-[48%] sm:py-3.5 sm:text-base"
              >
                {copied ? (
                  <>
                    <IoCheckmarkDone className="size-5 text-emerald-600 dark:text-emerald-400" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <FaShareAlt className="size-4" />
                    <span>Share Test</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setStage("test")}
                disabled={totalQuestions === 0}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#047077] bg-[#047077] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#03585e] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[48%] sm:py-3.5 sm:text-base"
              >
                <LuPlay className="size-4 sm:size-5" />
                <span>
                  {totalQuestions === 0
                    ? "No Questions in Comprehension"
                    : "Start Comprehension Test"}
                </span>
              </button>
            </div>
          </div>

          {/* PRO TIPS */}
          <div className="mx-4 mb-6 rounded-2xl bg-[#F4F4FC] px-5 py-5 dark:bg-[#2A2829] sm:mx-6 sm:px-6 md:mx-10 md:mb-8 md:px-8">
            <div className="mb-3 flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
              <CgDanger className="size-6 shrink-0" />
              <p className="font-montserrat text-lg font-semibold dark:text-white sm:text-xl">
                Reading Comprehension Pro Tips
              </p>
            </div>

            <ul className="space-y-2 py-1 text-xs leading-relaxed text-[#6F6F6F] dark:text-gray-300 sm:text-sm md:text-base">
              <li className="flex items-start gap-2">
                <span className="font-bold text-[#047077] dark:text-[#5fd1d7]">
                  •
                </span>
                <span>
                  <strong>Skim before deep-dive:</strong> Briefly glance over
                  the questions before reading the passage to understand what
                  focal points to look for.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <span className="font-bold text-[#047077] dark:text-[#5fd1d7]">
                  •
                </span>
                <span>
                  <strong>Rely strictly on text:</strong> Choose answers
                  strictly derived from the passage text; avoid bringing
                  external assumptions into the RC questions.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <span className="font-bold text-[#047077] dark:text-[#5fd1d7]">
                  •
                </span>
                <span>
                  <strong>Eliminate extreme options:</strong> Options
                  containing extreme words like <em>always, never, exclusively</em>{" "}
                  are often distractor traps unless explicitly stated.
                </span>
              </li>

              <li className="flex items-start gap-2">
                <span className="font-bold text-[#047077] dark:text-[#5fd1d7]">
                  •
                </span>
                <span>
                  <strong>Pacing &amp; Focus:</strong> Allocate appropriate time
                  per passage. If unsure of an answer, skip and return using
                  the palette.
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
