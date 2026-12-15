"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SlCalender } from "react-icons/sl";
import { CiClock2 } from "react-icons/ci";
import { GoChevronRight } from "react-icons/go";
import EditButton from "./EditButton";
import DeleteButton from "./DeleteButton";
import type { QuizMode } from "./QuizBrowser";

type Post = { id: number; title: string; subject: string; type?: "quiz" | "comprehension"; createdAt: string; timeLimit?: number; timeLimitPremium?: number };
export default function QuizCardGrid({ mode, subject, topic, category, date, limit = 10, isAdmin }: { mode: QuizMode; subject?: string; topic?: string; category?: string; date?: string; limit?: number; isAdmin: boolean }) {
  const [posts, setPosts] = useState<Post[]>([]); const [page, setPage] = useState(1); const [total, setTotal] = useState(0); const [loading, setLoading] = useState(true);
  useEffect(() => setPage(1), [mode, subject, topic, category, date]);
  useEffect(() => { const controller = new AbortController(); const params = new URLSearchParams({ page: String(page), limit: String(limit) }); ["subject", "topic", "category", "date"].forEach((key) => { const value = ({ subject, topic, category, date } as Record<string, string | undefined>)[key]; if (value) params.set(key, value); });
    setLoading(true); fetch(`/api/en/quiz-page/client/${mode}?${params}`, { signal: controller.signal, cache: "no-store" }).then((r) => r.ok ? r.json() : Promise.reject()).then((data) => { setPosts(data.posts ?? []); setTotal(data.totalCount ?? 0); }).catch((e) => { if (e?.name !== "AbortError") { setPosts([]); setTotal(0); } }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort();
  }, [mode, subject, topic, category, date, page, limit]);
  const pages = Math.max(1, Math.ceil(total / limit));
  return <div aria-live="polite">{loading ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{[1,2,3].map((n) => <div key={n} className="h-48 animate-pulse rounded-2xl bg-gray-200 dark:bg-[#303030]" />)}</div> : posts.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{posts.map((post, index) => <div key={post.id} className="flex flex-col rounded-2xl bg-white shadow dark:bg-[#242424]"><div className={`min-h-[93px] rounded-t-2xl px-8 pt-4 ${["bg-[#E9F3FF]","bg-[#EBFFE4]","bg-[#FFF1DF]"][index % 3]} dark:bg-[#303030]`}><p className="inline-block rounded-full bg-white/50 px-3 py-1 text-sm capitalize">{post.subject}</p><p className="line-clamp-2 py-4 text-lg font-bold dark:text-white">{post.title}</p></div><div className="relative flex gap-4 rounded-2xl bg-white px-8 py-4 dark:bg-[#242424]"><div className="flex items-center gap-2 text-my-text-color"><SlCalender />{new Date(post.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</div><div className="flex items-center gap-1 text-my-text-color"><CiClock2 />{Math.ceil(mode === "premium" ? post.timeLimitPremium ?? 0 : post.timeLimit ?? 0)} Min</div><Link href={`/quiz-test/${post.id}?mode=${mode}&type=${post.type ?? "quiz"}`} className="absolute -top-5 right-8 rounded-full bg-white p-2 shadow"><GoChevronRight className="size-6 text-[#3B82F6]" /></Link></div>{isAdmin && <div className="flex justify-around"><EditButton id={post.id} /><DeleteButton id={post.id} /></div>}</div>)}</div> : <p className="rounded-xl bg-white p-8 text-center dark:bg-[#242424]">No quizzes found for this filter.</p>}<div className="flex items-center justify-center gap-4 py-8"><button type="button" onClick={() => setPage((p) => p - 1)} disabled={page === 1 || loading} className="rounded bg-gray-200 px-4 py-2 disabled:opacity-50">Previous</button><span className="text-sm dark:text-white">Page {page} of {pages}</span><button type="button" onClick={() => setPage((p) => p + 1)} disabled={page >= pages || loading} className="rounded bg-gray-200 px-4 py-2 disabled:opacity-50">Next</button></div></div>;
}
