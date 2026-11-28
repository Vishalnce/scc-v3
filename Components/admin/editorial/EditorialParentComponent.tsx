"use client";
import { useEffect, useState } from "react";
import React from "react";
import ParentComponent from "../current-affairs-quiz/ParentComponent";

import PostFormBlog from "./PostFormEditorial";
import BlogQuizWrapper from "./EditorialQuizWrapper";
import PostFormEditorial from "./PostFormEditorial";
import EditorialQuizWrapper from "./EditorialQuizWrapper";

type PostType = {
  title: string;
  slug: string;
  topic: string;
  image: string;
  alt: string;
  summary: string;
  keywords: string;
  description: string;
  editorHtml: string;
  timeLimit: number;
  timeToRead: number;
  toc: string;
};

function EditorialParentComponent({
  post,
  editPostId,
}: {
  post?: PostType;
  editPostId?: number | null;
}) {
  const [postId, setPostId] = useState<number | null>(null);

  useEffect(() => {
    if (postId !== null) {
      console.log("Parent got new postId:", postId);
    }
  }, [postId]);

  return (
    <>
      <PostFormEditorial post={post} setPostId={setPostId} />

      <EditorialQuizWrapper id={postId ?? editPostId ?? null} />

      {/* <PostForm  post={post} setPostId={setPostId} />

  <QuestionWarpper id={postId ?? editPostId ?? null} /> */}
    </>
  );
}

// editId ? Number(editId) : postId

export default EditorialParentComponent;
