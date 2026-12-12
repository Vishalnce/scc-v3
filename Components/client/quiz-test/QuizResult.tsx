"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FaRegCircle } from "react-icons/fa";
import { IoCheckmarkCircleOutline } from "react-icons/io5";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { RxCrossCircled } from "react-icons/rx";
import LevelWise from "./LevelWise";
import MarksCard from "./MarksCard";
import Explanation from "./Explanation";
import RankCard from "./RankCard";
import RelatedConcept from "./RelatedConcept";
import RelatedQuiz from "./RelatedQuiz";
export default function QuizResult({
  questions,
  quizId,
  answers,
  topic,
  timeTaken,
  timeLimit,
  onRestart,
}: {
  questions: any[];
  quizId: number;
  timeTaken: number;
  timeLimit: number;
  topic: string;
  answers: { questionId: string; answer: number | null }[];
  onRestart: () => void;
}) {
  const marksCardRef = useRef<HTMLDivElement | null>(null);
  const [language, setLanguage] = useState<"english" | "hindi" | "both">("english");
  const hasHindi = questions.some((question) => question.hindi);

  // Explanation reads its content from the top-level question fields. Create a
  // result-only display shape so the scoring IDs and selected answers remain
  // unchanged while the review follows the selected language tab.
  const resultQuestions = questions.map((question) => {
    const hindi = question.hindi;

    if (language === "hindi" && hindi) {
      return {
        ...question,
        questionText: hindi.questionText,
        questionImage: hindi.questionImage,
        options: hindi.options,
        solutionText: hindi.solutionText,
        solution: hindi.solutionText,
      };
    }

    if (language === "both" && hindi) {
      return {
        ...question,
        // The English content remains the main result card. Explanation renders
        // this question's Hindi content as a separate, clearly labelled block.
        solution: question.solution ?? question.solutionText,
      };
    }

    return {
      ...question,
      solution: question.solution ?? question.solutionText,
    };
  });

useEffect(() => {
  if (marksCardRef.current) {
    const top = marksCardRef.current.getBoundingClientRect().top + window.scrollY;

    window.scrollTo({
      top: top - 100, // adjust this number (50, 80, 120…)
      behavior: "smooth",
    });
  }
}, []);


  return (
    <div className = " dark:bg-black">
      <div className="max-w-[1400px] mx-auto dark:bg-black  sm:py-14 pt-14 pb-4 ">
      {/* Header card */}

      <div ref={marksCardRef}>
        <MarksCard
          questions={resultQuestions}
          answers={answers}
          timeTaken={timeTaken}
          timeLimit={timeLimit}
          onRestart={onRestart}
          quizId={quizId}
        />
      </div>

      {/* Explanation section */}

      {hasHindi && (
        <div className="mt-8 flex justify-center px-4">
          <div
            className="inline-flex rounded-xl border border-[#047077] p-1"
            role="tablist"
            aria-label="Result language"
          >
            <button
              type="button"
              role="tab"
              aria-selected={language === "english"}
              onClick={() => setLanguage("english")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                language === "english"
                  ? "bg-[#047077] text-white"
                  : "text-[#047077] dark:text-[#5fd1d7]"
              }`}
            >
              A English
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={language === "hindi"}
              onClick={() => setLanguage("hindi")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                language === "hindi"
                  ? "bg-[#047077] text-white"
                  : "text-[#047077] dark:text-[#5fd1d7]"
              }`}
            >
              अ हिंदी
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={language === "both"}
              onClick={() => setLanguage("both")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                language === "both"
                  ? "bg-[#047077] text-white"
                  : "text-[#047077] dark:text-[#5fd1d7]"
              }`}
            >
              A / अ Both
            </button>
          </div>
        </div>
      )}

      <Explanation
        questions={resultQuestions}
        answers={answers}
        topic={topic}
        language={language}
      />

      {/* Performance by Level */}
      <LevelWise questions={resultQuestions} answers={answers} />

      <RankCard quizId={quizId} />

      <RelatedConcept topic = {topic}/>
      <RelatedQuiz topic = {topic}/>



    </div>
    </div>
    
  );
}
