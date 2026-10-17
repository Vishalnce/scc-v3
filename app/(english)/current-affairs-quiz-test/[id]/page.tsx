
import React from "react";
import QuizWrapper from "@/Components/client/current-affairs-quiz-test/QuizWrapper";
import CommentWrapper from "@/Components/client/comment/CommentWrapper";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  async function fetchPost(id: string) {
    try {
      const res = await fetch(
        `${siteUrl}/api/en/current-affairs-quiz-question/client?quizId=${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      if (!res.ok) {
        console.error("Quiz API failed:", res.status, await res.text());
        return null;
      }

      return await res.json();
    } catch (error) {
      console.error("Error fetching quiz:", error);
      return null;
    }
  }


  const res = await fetchPost(id);


  if (!res) {
    notFound();
  }

  return (
    <>
      <QuizWrapper
        quizId={id}
        timeLimit={res.timeLimit}
        topic={res.topic}
        subject={res.subject}
      />
{/* 
      <CommentWrapper parentId={id} parentType="quizId" /> */}
    </>
  );
}
