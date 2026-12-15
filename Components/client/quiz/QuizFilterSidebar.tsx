"use client";
import { subjectOptions } from "@/constants/admin-quiz/options";
import { topicOptionsBySubject } from "@/constants/concepts/topicOptionsBySubject";
import type { QuizMode } from "./QuizBrowser";
import { useState } from "react";

export default function QuizFilterSidebar({ mode, selectedSubject, selectedTopic, onFilterChange }: { mode: QuizMode; selectedSubject?: string; selectedTopic?: string; onFilterChange: (subject?: string, topic?: string) => void }) {
  const [expanded, setExpanded] = useState(selectedSubject);
  return <aside className="h-fit rounded-xl bg-white p-4 shadow-sm dark:bg-[#242424] lg:sticky lg:top-4">
    <p className="pb-3 text-sm font-semibold text-gray-500">FILTER {mode === "basic" ? "FREE" : "PREMIUM"} QUIZZES</p>
    <button type="button" onClick={() => { setExpanded(undefined); onFilterChange(); }} className={`mb-2 block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold ${!selectedSubject ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}>All Quizzes</button>
    <div className="max-h-[65vh] space-y-1 overflow-y-auto pr-1">{subjectOptions.map((item) => { const open = expanded === item.value; const topics = topicOptionsBySubject[item.value] ?? []; return <div key={item.value}>
      <button type="button" onClick={() => { setExpanded(open ? undefined : item.value); onFilterChange(item.value); }} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold ${selectedSubject === item.value ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}>{item.label}<span>{open ? "−" : "+"}</span></button>
      {open && <div className="ml-3 mt-1 space-y-1 border-l border-[#007076]/30 pl-2">{topics.map((topic) => <button key={topic.value} type="button" onClick={() => onFilterChange(item.value, topic.value)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${selectedTopic === topic.value ? "bg-[#007076] text-white" : "text-gray-600 hover:bg-[#e6f5f5] dark:text-gray-300"}`}>{topic.label}</button>)}</div>}
    </div>; })}</div>
  </aside>;
}
