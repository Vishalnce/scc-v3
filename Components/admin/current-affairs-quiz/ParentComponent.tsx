"use client";

import { useEffect, useState } from "react";
import PostForm from "./PostForm";
import QuestionWarpper from "./PostQuestionWarpper";

type PostType = {
  id: string;
  title: string;
  topic: string;
  timeLimit: number;
  keywords: string;
  description: string;
  currentAffairsQuizzes?: {
    id: string;
    postId: string;
    questionText: string;
    options: unknown;
    solutionText: string;
    correctOption: number;
    marksPositive: number;
    marksNegative: number;
    level: string;
  }[];
};

function ParentComponent({
  post,
  editPostId,
}: {
  post?: PostType | null;
  editPostId?: string | null;
}) {
  const [postId, setPostId] = useState<string | null>(null);

  useEffect(() => {
    if (postId !== null) {
      console.log("Parent got new postId:", postId);
    }
  }, [postId]);

  return (
    <>
      <PostForm post={post} setPostId={setPostId} />

      <QuestionWarpper id={postId ?? editPostId ?? null} />
    </>
  );
}

export default ParentComponent;