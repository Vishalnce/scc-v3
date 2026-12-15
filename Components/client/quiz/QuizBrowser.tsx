"use client";

import { useState } from "react";
import QuizCardGrid from "./QuizCardGrid";
import QuizFilterSidebar from "./QuizFilterSidebar";

export type QuizMode = "basic" | "premium";

export default function QuizBrowser({ initialMode = "basic", subject, topic, category, date, limit = 10, isAdmin }: {
  initialMode?: QuizMode; subject?: string; topic?: string; category?: string; date?: string; limit?: number; isAdmin: boolean;
}) {
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [selectedSubject, setSelectedSubject] = useState(subject);
  const [selectedTopic, setSelectedTopic] = useState(topic);
  function updateUrl(nextMode = mode, nextSubject = selectedSubject, nextTopic = selectedTopic) {
    const params = new URLSearchParams(window.location.search);
    params.set("mode", nextMode); params.delete("page");
    nextSubject ? params.set("subject", nextSubject) : params.delete("subject");
    nextTopic ? params.set("topic", nextTopic) : params.delete("topic");
    window.history.replaceState(null, "", `/quiz?${params.toString()}`);
  }
  function changeFilter(nextSubject?: string, nextTopic?: string) {
    setSelectedSubject(nextSubject); setSelectedTopic(nextTopic); updateUrl(mode, nextSubject, nextTopic);
  }
  function changeMode(next: QuizMode) { setMode(next); updateUrl(next); }
  return <>
    <div className="grid gap-4 md:grid-cols-2">
      {(["basic", "premium"] as QuizMode[]).map((item) => (
        <button key={item} type="button" onClick={() => changeMode(item)} aria-pressed={mode === item}
          className={`flex items-center gap-4 rounded-xl border-2 bg-white px-5 py-4 text-left shadow-sm transition dark:bg-[#242424] ${mode === item ? "border-[#007076]" : "border-transparent"}`}>
          <span className="text-3xl" aria-hidden="true">{item === "basic" ? "📖" : "👑"}</span>
          <span><span className="flex items-center gap-2 text-lg font-bold dark:text-white">{item === "basic" ? "Free Quizzes" : "Premium Quizzes"}<span className={`rounded px-2 py-0.5 text-xs ${item === "basic" ? "bg-[#d9f4f4] text-[#007076]" : "bg-[#fff1a8] text-[#806300]"}`}>{item === "basic" ? "FREE" : "PRO"}</span></span><span className="text-sm text-my-text-color">{item === "basic" ? "Practice standard quizzes and comprehension." : "Unlock premium quiz practice and comprehension."}</span></span>
          <span className={`ml-auto h-5 w-5 rounded-full border-2 ${mode === item ? "border-[#007076] bg-[#007076] ring-2 ring-white" : "border-gray-300"}`} />
        </button>
      ))}
    </div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
      <QuizFilterSidebar mode={mode} selectedSubject={selectedSubject} selectedTopic={selectedTopic} onFilterChange={changeFilter} />
      <QuizCardGrid mode={mode} subject={selectedSubject} topic={selectedTopic} category={category} date={date} limit={limit} isAdmin={isAdmin} />
    </div>
  </>;
}
