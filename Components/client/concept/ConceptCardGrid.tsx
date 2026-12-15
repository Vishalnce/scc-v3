"use client";

import DeleteButton from "./DeleteButton";
import EditButton from "./EditButton";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SlCalender } from "react-icons/sl";
import { CiClock2 } from "react-icons/ci";
import { GoChevronRight } from "react-icons/go";
import type { ConceptMode } from "./ConceptBrowser";

type Post = {
  id: number;
  title: string;
  slug: string;
  topic: string;
  createdAt: string;
  timeToRead: number;
};
type Filters = {
  topic?: string;
  category?: string;
  subject?: string;
  date?: string;
};
type Props = Filters & { mode: ConceptMode; isAdmin: boolean; limit?: number };
const colors = [
  { bg: "bg-[#E9F3FF]", icon: "text-[#3B82F6]" },
  { bg: "bg-[#EBFFE4]", icon: "text-[#22C55E]" },
  { bg: "bg-[#FFF1DF]", icon: "text-[#F59E0B]" },
];

export default function ConceptCardGrid({
  mode,
  topic,
  category,
  subject,
  date,
  isAdmin,
  limit = 10,
}: Props) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => setPage(1), [mode, topic, category, subject, date]);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      mode,
    });
    if (topic) params.set("topic", topic);
    if (category) params.set("category", category);
    if (subject) params.set("subject", subject);
    if (date) params.set("date", date);
    async function loadPosts() {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/en/concept/client?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to load concepts");
        const data: { posts: Post[]; totalCount: number } =
          await response.json();
        setPosts(data.posts);
        setTotalCount(data.totalCount);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          setPosts([]);
          setTotalCount(0);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, [mode, topic, category, subject, date, page, limit]);
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return (
    <div aria-live="polite">
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-2xl bg-gray-200 dark:bg-[#303030]"
            />
          ))}
        </div>
      ) : posts.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => {
            const color = colors[index % colors.length];
            return (
              <div
                key={post.id}
                className="flex min-w-0 flex-col rounded-2xl bg-white shadow-[0_0_6px_rgba(0,0,0,0.2)] transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] dark:bg-[#242424] dark:shadow-[0_0_8px_rgba(0,0,0,0.5)] dark:hover:shadow-[0_10px_25px_rgba(0,0,0,0.45)]"
              >
                <div
                  className={`flex min-h-[93px] flex-col items-start rounded-t-2xl px-8 pt-4 ${color.bg} dark:bg-[#303030]`}
                >
                  <p className="inline-block rounded-full bg-[#FFFFFF80] px-3 py-1 text-sm capitalize text-gray-800 dark:bg-[#ffffff15] dark:text-gray-200">
                    {post.topic}
                  </p>
                  <p className="line-clamp-2 py-4 text-lg font-bold text-gray-900 dark:text-white">
                    {post.title}
                  </p>
                </div>
                <div className="relative flex flex-row gap-4 rounded-2xl bg-white px-8 py-4 dark:bg-[#242424]">
                  <div className="flex items-center gap-2 text-my-text-color dark:text-gray-300">
                    <SlCalender />
                    <p>
                      {new Date(post.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-my-text-color dark:text-gray-300">
                    <CiClock2 />
                    <p>{Math.ceil(post.timeToRead)} Min</p>
                  </div>
                  <Link
                    href={`/concept-page/${post.slug}?mode=${mode}`}
                    className="absolute -top-5 right-8 rounded-full bg-white p-2 shadow-[0_0_6px_rgba(0,0,0,0.2)] dark:bg-[#303030] dark:shadow-[0_0_6px_rgba(0,0,0,0.6)]"
                  >
                    <GoChevronRight
                      className={`my-auto size-6 ${color.icon}`}
                    />
                  </Link>
                </div>
                {isAdmin && (
                  <div className="flex flex-row items-center justify-around max-md:hidden">
                    <EditButton slug={post.slug} />
                    <DeleteButton slug={post.slug} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-xl bg-white p-8 text-center text-my-text-color shadow-sm dark:bg-[#242424]">
          No concepts found for this filter.
        </p>
      )}
      <div className="flex items-center justify-center gap-4 py-8">
        <button
          type="button"
          onClick={() => setPage((current) => current - 1)}
          disabled={page === 1 || isLoading}
          className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300 disabled:pointer-events-none disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-sm dark:text-white">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((current) => current + 1)}
          disabled={page >= totalPages || isLoading}
          className="rounded bg-gray-200 px-4 py-2 hover:bg-gray-300 disabled:pointer-events-none disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
