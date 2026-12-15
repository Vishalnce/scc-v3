"use client";

import { useEffect, useState } from "react";

type Props = { postId: number; endpoint: string; field: string; emptyMessage: string };

export default function PremiumTextSection({ postId, endpoint, field, emptyMessage }: Props) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const response = await fetch(`${endpoint}?postId=${postId}`, { signal: controller.signal });
        const data = await response.json();
        if (response.ok && typeof data[field] === "string") setContent(data[field]);
        else setContent(null);
      } catch {
        setContent(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [endpoint, field, postId]);

  if (loading) return <p className="text-slate-500">Loading premium content...</p>;
  if (!content) return <p className="text-slate-500">{emptyMessage}</p>;
  return <div className="prose max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: content }} />;
}
