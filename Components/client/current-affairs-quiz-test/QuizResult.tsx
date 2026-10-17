"use client";

import { useEffect, useRef, useState } from "react";

import MarksCard from "./MarksCard";
import Explanation from "./Explanation";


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
  quizId: string;
  timeTaken: number;
  timeLimit: number;
  topic: string;
  answers: { questionId: string; answer: number | null }[];
  onRestart: () => void;
}) {
  const marksCardRef = useRef<HTMLDivElement | null>(null);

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
          questions={questions}
          answers={answers}
          timeTaken={timeTaken}
          timeLimit={timeLimit}
          onRestart={onRestart}
          quizId={quizId}
        />
      </div>

      {/* Explanation section */}

      <Explanation questions={questions} answers={answers} topic={topic} />




    </div>
    </div>
    
  );
}
