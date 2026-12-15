"use client";

import { subjectOptions } from "@/constants/admin-quiz/options";
import { topicOptionsBySubject } from "@/constants/concepts/topicOptionsBySubject";
import { useState } from "react";
import type { ConceptMode } from "./ConceptBrowser";

type Props = {
  mode: ConceptMode;
  selectedSubject?: string;
  selectedTopic?: string;
  onFilterChange: (filters: { subject?: string; topic?: string }) => void;
};

export default function ConceptFilterSidebar({
  mode,
  selectedSubject,
  selectedTopic,
  onFilterChange,
}: Props) {
  const [expandedSubject, setExpandedSubject] = useState<string | undefined>(
    selectedSubject,
  );

  function handleSubjectClick(subject: string) {
    if (expandedSubject === subject) {
      setExpandedSubject(undefined);
      return;
    }
    setExpandedSubject(subject);
    onFilterChange({ subject });
  }

  function handleAllConcepts() {
    setExpandedSubject(undefined);
    onFilterChange({});
  }

  return (
    <aside className="h-fit rounded-xl bg-white p-4 shadow-sm dark:bg-[#242424] lg:sticky lg:top-4">
      <p className="pb-3 text-sm font-semibold text-gray-500">
        FILTER {mode === "basic" ? "FREE" : "PREMIUM"} CONCEPTS
      </p>
      <button
        type="button"
        onClick={handleAllConcepts}
        className={`mb-2 block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${!selectedSubject ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
      >
        All Concepts
      </button>
      <div className="max-h-[65vh] space-y-1 overflow-y-auto pr-1">
        {subjectOptions.map((subject) => {
          const isSelected = selectedSubject === subject.value;
          const isExpanded = expandedSubject === subject.value;
          const topics = topicOptionsBySubject[subject.value] ?? [];
          return (
            <div key={subject.value}>
              <button
                type="button"
                onClick={() => handleSubjectClick(subject.value)}
                aria-expanded={isExpanded}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${isSelected ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
              >
                {subject.label}
                <span aria-hidden="true">{isExpanded ? "−" : "+"}</span>
              </button>
              {isExpanded && topics.length > 0 && (
                <div className="ml-3 mt-1 space-y-1 border-l border-[#007076]/30 pl-2">
                  {topics.map((topic) => (
                    <button
                      key={topic.value}
                      type="button"
                      onClick={() =>
                        onFilterChange({
                          subject: subject.value,
                          topic: topic.value,
                        })
                      }
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${selectedTopic === topic.value ? "bg-[#007076] text-white" : "text-gray-600 hover:bg-[#e6f5f5] dark:text-gray-300"}`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
