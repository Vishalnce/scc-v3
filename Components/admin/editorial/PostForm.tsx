"use client";

import CurrentAffairsPostForm from "../current-affairs/PostForm";

type EditorialPost = {
  id?: number;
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
  timeLimitPremium: number | null;
  timeToRead: number;
  toc: string;
};

export default function PostForm({
  post,
  setPostId,
}: {
  post?: EditorialPost;
  setPostId: (id: number | null) => void;
}) {
  return (
    <CurrentAffairsPostForm
      post={post}
      setPostId={setPostId}
      apiPath="/api/en/editorial/admin"
    />
  );
}
