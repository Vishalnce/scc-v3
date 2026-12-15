"use client";

import { useEffect, useState } from "react";
import QuizDashboardList from "./QuizDashboardList";

type QuizMode = "basic" | "premium";

const quizTopics = [
  "National Affairs",
  "Polity & Governance",
  "International Affairs",
  "Economy & Banking",
  "Business & Finance",
  "Defence & Security",
  "Science & Technology",
  "AI & Space",
  "Environment & Geography",
  "History & Culture",
  "Awards & Personalities",
  "Books & Events",
  "Sports",
  "Agriculture & Energy",
  "Infrastructure & Schemes",
  "Miscellaneous",
];

export default function CurrentAffairsQuizDashboard({
  mode,
  initialTopic,
}: {
  mode: QuizMode;
  initialTopic?: string;
}) {
  const [topic, setTopic] = useState(initialTopic);

  useEffect(() => {
    setTopic(initialTopic);
  }, [initialTopic]);

  const selectTopic = (nextTopic?: string) => {
    setTopic(nextTopic);

    const params = new URLSearchParams({ mode });
    if (nextTopic) params.set("topic", nextTopic);
    window.history.pushState(null, "", `/current-affairs-quiz?${params}`);
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
      <aside className="rounded-xl bg-white p-3 shadow-sm dark:bg-[#242424]">
        <p className="px-3 pb-2 text-sm font-semibold text-gray-500">
          FILTER BY TOPIC
        </p>
        <button
          type="button"
          onClick={() => selectTopic()}
          className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${!topic ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
        >
          All Quizzes
        </button>
        {quizTopics.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => selectTopic(item)}
            className={`mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm transition ${topic === item ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
          >
            {item}
          </button>
        ))}
      </aside>

      <div>
        <QuizDashboardList mode={mode} topic={topic} />
      </div>
    </div>
  );
}
