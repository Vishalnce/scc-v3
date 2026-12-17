"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";

const statuses = [
  { value: "", label: "All status" },
  { value: "APPLICATION_OPEN", label: "Application Open" },
  { value: "UPCOMING", label: "Upcoming" },
  { value: "NOTIFICATION_AWAITED", label: "Notification Awaited" },
  { value: "APPLICATION_CLOSED", label: "Application Closed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

type Suggestion = {
  title: string;
  fullName: string;
  slug: string;
};

export default function UpcomingExamFilters({
  search: initialSearch = "",
  year: initialYear = "",
  status: initialStatus = "",
}: {
  search?: string;
  year?: string;
  status?: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [year, setYear] = useState(initialYear);
  const [status, setStatus] = useState(initialStatus);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const value = search.trim();
    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/en/upcoming-exam/client?search=${encodeURIComponent(value)}&limit=5`,
        );
        if (!response.ok) return;

        const data = await response.json();
        setSuggestions(data.posts || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Unable to fetch exam suggestions:", error);
      }
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [search]);

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();

    if (search.trim()) params.set("search", search.trim());
    if (year) params.set("year", year);
    if (status) params.set("status", status);

    router.push(`/upcoming-exam?${params.toString()}`);
  }

  return (
    <form
      onSubmit={applyFilters}
      className="flex flex-col gap-3 lg:flex-row lg:items-center"
    >
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search examinations</span>
        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-500" />
        <input
          className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-800 outline-none focus:border-teal-700"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setShowSuggestions(true);
          }}
          onBlur={() => window.setTimeout(() => setShowSuggestions(false), 150)}
          onFocus={() => suggestions.length && setShowSuggestions(true)}
          placeholder="Search examinations (SSC CGL, CHSL, MTS...)"
        />

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            {suggestions.map((exam) => (
              <button
                key={exam.slug}
                type="button"
                onMouseDown={() => router.push(`/upcoming-exam-page/${exam.slug}`)}
                className="block w-full border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-teal-50"
              >
                <span className="block font-semibold text-slate-900">{exam.title}</span>
                <span className="block text-sm text-slate-500">{exam.fullName}</span>
              </button>
            ))}
          </div>
        )}
      </label>

      <select
        className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none focus:border-teal-700"
        value={year}
        onChange={(event) => setYear(event.target.value)}
        aria-label="Filter by year"
      >
        <option value="">All exam years</option>
        {[2025, 2026, 2027, 2028, 2029].map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <select
        className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 outline-none focus:border-teal-700"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
        aria-label="Filter by status"
      >
        {statuses.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800"
      >
        Search
      </button>
    </form>
  );
}
