import React from "react";
import QuizWrapper from "@/Components/client/quiz-test/QuizWrapper";
import CommentWrapper from "@/Components/client/comment/CommentWrapper";
import ComprehensionClientWrapper from "@/Components/client/comprehension-test/ComprehensionClientWrapper";
import { notFound } from "next/navigation";

export default async function page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { id } = await params;
  const { type } = await searchParams;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // English Comprehension test flow
  if (type === "comprehension") {
    try {
      const res = await fetch(`${siteUrl}/api/en/comp/client/${id}`, {
        cache: "no-store",
      });

      if (res.ok) {
        const data = await res.json();
        if (data.quiz) {
          return (
            <>
              <ComprehensionClientWrapper quiz={data.quiz} />
              <CommentWrapper parentId={Number(id)} parentType="quizId" />
            </>
          );
        }
      }
    } catch (error) {
      console.error("Error fetching comprehension test:", error);
    }
  }

  // Default / Standalone Quiz Flow
  async function fetchPost(id: string) {
    try {
      const res = await fetch(`${siteUrl}/api/en/quiz/client/${id}`, {
        cache: "no-store",
      });

      if (!res.ok) return null;

      const post: any = await res.json();
      return post;
    } catch (error) {
      console.log(`error while fetching quiz: ${error}`);
      return null;
    }
  }

  const res = await fetchPost(id);

  if (!res) {
    return notFound();
  }

  // If quiz record has type === 'comprehension' but opened without ?type=comprehension
  if (res.type === "comprehension") {
    try {
      const compRes = await fetch(`${siteUrl}/api/en/comp/client/${id}`, {
        cache: "no-store",
      });

      if (compRes.ok) {
        const compData = await compRes.json();
        if (compData.quiz) {
          return (
            <>
              <ComprehensionClientWrapper quiz={compData.quiz} />
              <CommentWrapper parentId={Number(id)} parentType="quizId" />
            </>
          );
        }
      }
    } catch (error) {
      console.error("Auto-detect comprehension test error:", error);
    }
  }

  return (
    <>
      <QuizWrapper
        quizId={Number(id)}
        timeLimit={res.timeLimit}
        topic={res.topic}
        subject={res.subject}
        apiPath="/api/en/question/client"
        idParam="quizId"
      />

      <CommentWrapper parentId={Number(id)} parentType="quizId" />
    </>
  );
}
