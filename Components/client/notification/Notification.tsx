"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowUpRight, FiBell, FiBookOpen, FiChevronLeft, FiChevronRight, FiClock, FiInbox } from "react-icons/fi";

type Notification = { id: string; title: string; path: string; createdAt: string };

function Notification() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const router = useRouter();
  const TAKE = 10;

  async function fetchNotifications(currentPage: number) {
    try {
      setLoading(true);
      const skip = (currentPage - 1) * TAKE;
      const res = await fetch(`/api/en/notification/client?take=${TAKE}&skip=${skip}`);
      const data = await res.json();
      setNotifications(data.notifications);
      setHasMore(data.notifications.length === TAKE);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function init() {
      const alreadyCleaned = sessionStorage.getItem("noti_cleaned");
      if (!alreadyCleaned) {
        await fetch("/api/en/notification/client", { method: "DELETE" });
        sessionStorage.setItem("noti_cleaned", "true");
      }
      fetchNotifications(1);
    }
    init();
  }, []);

  function goToPage(nextPage: number) {
    if (nextPage < 1) return;
    setPage(nextPage);
    fetchNotifications(nextPage);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-[#0b1220] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 px-6 py-8 text-white shadow-xl shadow-blue-200/40 dark:shadow-none sm:px-10 sm:py-10">
          <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-cyan-300/10" />
          <div className="relative flex items-start justify-between gap-5">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur-sm"><FiBookOpen aria-hidden="true" /> SSC learning updates</div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Notifications</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50 sm:text-base">Stay updated with new lessons, quizzes, exam tips, and important announcements.</p>
            </div>
            <div className="hidden rounded-2xl bg-white/15 p-4 backdrop-blur-sm sm:block"><FiBell className="h-8 w-8" aria-hidden="true" /></div>
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">Your learning feed</p><h2 className="mt-1 text-xl font-bold sm:text-2xl">Latest updates</h2></div>
            {!loading && notifications.length > 0 && <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">Page {page}</span>}
          </div>

          {loading ? (
            <div className="space-y-4" aria-label="Loading notifications">{[1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />)}</div>
          ) : notifications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300"><FiInbox className="h-8 w-8" aria-hidden="true" /></div>
              <h3 className="mt-5 text-lg font-bold">You are all caught up!</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">New lessons, quizzes, and exam updates will appear here when they are available.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <button key={notification.id} type="button" onClick={() => router.push(notification.path)} className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/70 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-700 dark:hover:shadow-none dark:focus:ring-offset-[#0b1220] sm:p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-500/10 dark:text-blue-300 dark:group-hover:bg-blue-500"><FiBell className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-base font-bold leading-6 text-slate-800 transition group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-300 sm:text-lg">{notification.title}</span><span className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm"><FiClock aria-hidden="true" />{new Date(notification.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span></span>
                  <FiArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-blue-600 dark:group-hover:text-blue-300" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {!loading && notifications.length > 0 && <nav className="mt-8 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900" aria-label="Notification pages">
            <button type="button" onClick={() => goToPage(page - 1)} disabled={page === 1} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 sm:px-4"><FiChevronLeft aria-hidden="true" /><span className="hidden sm:inline">Previous</span></button>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Page {page}</span>
            <button type="button" onClick={() => goToPage(page + 1)} disabled={!hasMore} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-blue-300 dark:hover:bg-blue-500/10 sm:px-4"><span className="hidden sm:inline">Next</span><FiChevronRight aria-hidden="true" /></button>
          </nav>}
        </section>
      </div>
    </main>
  );
}

export default Notification;
