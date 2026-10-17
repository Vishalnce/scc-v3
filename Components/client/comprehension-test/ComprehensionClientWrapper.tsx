"use client";

import { useState, useEffect, useMemo } from "react";
import ComprehensionIntro from "./ComprehensionIntro";
import ComprehensionTest from "./ComprehensionTest";
import ComprehensionResult from "./ComprehensionResult";
import type { QuizData, FlattenedQuestion } from "./types";

export default function ComprehensionClientWrapper({ quiz }: { quiz: QuizData }) {

  const [stage, setStage] = useState<"intro" | "test" | "result">("intro");

  const [currentIdx, setCurrentIdx] = useState(0);

  const [answers, setAnswers] = useState<Record<string, number | null>>({});

  const [timeRemaining, setTimeRemaining] = useState<number>(

    Math.max(60, Math.round((quiz.timeLimit || 15) * 60))

 );

  const [timeTaken, setTimeTaken] = useState(0);

  const [copied, setCopied] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);



  const handleShare = async () => {

    const url = typeof window !== "undefined" ? window.location.href : "";

    if (navigator.share) {

      try {

        await navigator.share({

          title: quiz.title,

          text: `Practice this Reading Comprehension Test: ${quiz.title}`,

          url,

        });

        return;

      } catch {

        // user cancelled or failed

      }

    }



    try {

      await navigator.clipboard.writeText(url);

      setCopied(true);

      setTimeout(() => setCopied(false), 2500);

    } catch {

      prompt("Copy this link:", url);

    }

  };



  // Flatten questions from passages

  const flatQuestions: FlattenedQuestion[] = useMemo(() => {

    const list: FlattenedQuestion[] = [];

    (quiz.comprehensionPassages || []).forEach((passage, pIdx) => {

      (passage.questions || []).forEach((q, qIdx) => {

        let opts: { text: string }[] = [];

        if (Array.isArray(q.options)) {

          opts = q.options.map((opt: any) => ({

            text: opt?.text || opt?.label || String(opt || ""),

          }));

        }

        list.push({

          id: q.id,

          passageId: passage.id,

          passageIndex: pIdx,

          passageText: passage.passageText,

          questionIndexInPassage: qIdx,

          questionText: q.questionText,

          options: opts,

          correctOption: q.correctOption,

          solution: q.solution,

          marksPositive: q.marksPositive ?? 2,

          marksNegative: q.marksNegative ?? 0.5,

          level: q.level || "Medium",

        });

      });

    });

    return list;

  }, [quiz]);



  const totalQuestions = flatQuestions.length;

  const currentQuestion = flatQuestions[currentIdx];



  // Timer effect

  useEffect(() => {

    if (stage !== "test") return;



    const timer = setInterval(() => {

      setTimeRemaining((prev) => {

        if (prev <= 1) {

          clearInterval(timer);

          handleSubmitTest();

          return 0;

        }

        return prev - 1;

      });

      setTimeTaken((prev) => prev + 1);

    }, 1000);



    return () => clearInterval(timer);

  }, [stage]);



  const handleSelectOption = (questionId: string, optIndex: number) => {

    setAnswers((prev) => ({

      ...prev,

      [questionId]: prev[questionId] === optIndex ? null : optIndex,

    }));

  };



  const handleSubmitTest = () => {

    setStage("result");

  };



  const handleRestart = () => {

    setAnswers({});

    setCurrentIdx(0);

    setTimeRemaining(Math.max(60, Math.round((quiz.timeLimit || 15) * 60)));

    setTimeTaken(0);

    setStage("intro");

  };



  const formatTimer = (seconds: number) => {

    const mins = Math.floor(seconds / 60);

    const secs = seconds % 60;

    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

  };



  // Result metrics

  const evaluation = useMemo(() => {

    let totalMarks = 0;

    let earnedMarks = 0;

    let correctCount = 0;

    let incorrectCount = 0;

    let unattemptedCount = 0;



    flatQuestions.forEach((q) => {

      totalMarks += Number(q.marksPositive || 2);

      const userAns = answers[q.id];



      // Support 0-based or 1-based indexing in correctOption

      const is0Based = q.correctOption >= 0 && q.correctOption <= 3;

      const targetCorrectIdx = is0Based ? q.correctOption : q.correctOption - 1;



      if (userAns === null || userAns === undefined) {

        unattemptedCount++;

      } else if (userAns === targetCorrectIdx) {

        correctCount++;

        earnedMarks += Number(q.marksPositive || 2);

      } else {

        incorrectCount++;

        const rawNeg = Number(q.marksNegative || 0.5);

        earnedMarks -= rawNeg > 0 ? rawNeg : -rawNeg;

      }

    });



    const attempted = correctCount + incorrectCount;

    const accuracy = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;



    return {

      totalMarks,

      earnedMarks: Math.max(0, Math.round(earnedMarks * 100) / 100),

      correctCount,

      incorrectCount,

      unattemptedCount,

      accuracy,

    };

  }, [flatQuestions, answers]);



  

  if (stage === "intro") {
    return <ComprehensionIntro quiz={quiz} flatQuestions={flatQuestions} totalQuestions={totalQuestions} setStage={setStage} handleShare={handleShare} copied={copied} posMarks={flatQuestions[0]?.marksPositive ?? 2} negMarks={flatQuestions[0]?.marksNegative ?? 0.5} />;
  }

  if (stage === "test" && currentQuestion) {
    return <ComprehensionTest quiz={quiz} currentQuestion={currentQuestion} currentIdx={currentIdx} totalQuestions={totalQuestions} answers={answers} timeRemaining={timeRemaining} formatTimer={formatTimer} handleSubmitTest={handleSubmitTest} handleSelectOption={handleSelectOption} setCurrentIdx={setCurrentIdx} flatQuestions={flatQuestions} showSubmitModal={showSubmitModal} setShowSubmitModal={setShowSubmitModal} />;
  }

  if (stage === "result") {
    return <ComprehensionResult quiz={quiz} handleRestart={handleRestart} evaluation={evaluation} timeTaken={timeTaken} formatTimer={formatTimer} flatQuestions={flatQuestions} answers={answers} />;
  }

  return null;
}
