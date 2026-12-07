"use client";

import { useEffect, useState } from "react";

type PremiumTextSectionProps = {
  postId: number;
  endpoint: string;
  field: "explanationText" | "ImportanceText" | "examFactsText" | "quickNotesText";
  emptyMessage: string;
};

export default function PremiumTextSection({ postId, endpoint, field, emptyMessage }: PremiumTextSectionProps) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${endpoint}?postId=${postId}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setContent(data?.[field] ?? ""))
      .catch(() => setContent(""))
      .finally(() => setLoading(false));
  }, [endpoint, field, postId]);

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;
  if (!content) return <p className="text-sm text-slate-500">{emptyMessage}</p>;

  return <div className="prose max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: content }} />;
}
