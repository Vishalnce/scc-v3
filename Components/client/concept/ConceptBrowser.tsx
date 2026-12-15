"use client";

import { useState } from "react";
import ConceptCardGrid from "./ConceptCardGrid";
import ConceptFilterSidebar from "./ConceptFilterSidebar";

export type ConceptMode = "basic" | "premium";
type Props = {
  initialTopic?: string;
  initialMode?: ConceptMode;
  category?: string;
  subject?: string;
  date?: string;
  limit?: number;
  isAdmin: boolean;
};

export default function ConceptBrowser({
  initialTopic,
  initialMode = "basic",
  category,
  subject,
  date,
  limit,
  isAdmin,
}: Props) {
  const [topic, setTopic] = useState(initialTopic);
  const [selectedSubject, setSelectedSubject] = useState(subject);
  const [mode, setMode] = useState<ConceptMode>(initialMode);
  function updateUrl(nextSubject = selectedSubject, nextTopic = topic, nextMode = mode) {
    const params = new URLSearchParams(window.location.search);
    params.delete("page");
    if (nextSubject) params.set("subject", nextSubject);
    else params.delete("subject");
    if (nextTopic) params.set("topic", nextTopic);
    else params.delete("topic");
    params.set("mode", nextMode);
    window.history.replaceState(null, "", `/concept?${params.toString()}`);
  }
  function handleFilterChange(filters: { subject?: string; topic?: string }) {
    setSelectedSubject(filters.subject);
    setTopic(filters.topic);
    updateUrl(filters.subject, filters.topic);
  }
  function handleModeChange(nextMode: ConceptMode) {
    setMode(nextMode);
    updateUrl(selectedSubject, topic, nextMode);
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => handleModeChange("basic")}
          aria-pressed={mode === "basic"}
          className={`flex items-center gap-4 rounded-xl border-2 bg-white px-5 py-4 text-left shadow-sm transition dark:bg-[#242424] ${mode === "basic" ? "border-[#007076]" : "border-transparent"}`}
        >
          <span className="text-3xl" aria-hidden="true">
            📖
          </span>
          <span>
            <span className="flex items-center gap-2 text-lg font-bold dark:text-white">
              Learn Concepts{" "}
              <span className="rounded bg-[#d9f4f4] px-2 py-0.5 text-xs text-[#007076]">
                FREE
              </span>
            </span>
            <span className="text-sm text-my-text-color">
              Clear topic-wise explanations and quick revision notes.
            </span>
          </span>
          <span
            className={`ml-auto h-5 w-5 rounded-full border-2 ${mode === "basic" ? "border-[#007076] bg-[#007076] ring-2 ring-white" : "border-gray-300"}`}
          />
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("premium")}
          aria-pressed={mode === "premium"}
          className={`flex items-center gap-4 rounded-xl border-2 bg-white px-5 py-4 text-left shadow-sm transition dark:bg-[#242424] ${mode === "premium" ? "border-[#007076]" : "border-transparent"}`}
        >
          <span className="text-3xl" aria-hidden="true">
            👑
          </span>
          <span>
            <span className="flex items-center gap-2 text-lg font-bold dark:text-white">
              Premium Practice{" "}
              <span className="rounded bg-[#fff1a8] px-2 py-0.5 text-xs text-[#806300]">
                PRO
              </span>
            </span>
            <span className="text-sm text-my-text-color">
              Detailed explanations, exam facts, and premium quizzes.
            </span>
          </span>
          <span
            className={`ml-auto h-5 w-5 rounded-full border-2 ${mode === "premium" ? "border-[#007076] bg-[#007076] ring-2 ring-white" : "border-gray-300"}`}
          />
        </button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
        <ConceptFilterSidebar
          mode={mode}
          selectedSubject={selectedSubject}
          selectedTopic={topic}
          onFilterChange={handleFilterChange}
        />
        <ConceptCardGrid
          mode={mode}
          topic={topic}
          category={category}
          subject={selectedSubject}
          date={date}
          limit={limit}
          isAdmin={isAdmin}
        />
      </div>
    </>
  );
}
