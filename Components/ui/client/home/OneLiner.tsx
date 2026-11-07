"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";

type Item = {
  id: number;
  content: string;
  createdAt: string;
};

export default function OneLiner() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchOneLiner = async () => {
      try {
        setLoading(true);
        setError(false);

        const res = await fetch(
          "/api/en/one-liner/client?limit=20&page=1"
        );

        if (!res.ok) {
          throw new Error("Failed to fetch one-liners");
        }

        const data = await res.json();
        setItems(data.contents || []);
      } catch (err) {
        console.error("One-liner fetch error:", err);
        setError(true);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOneLiner();
  }, []);

  function formatDate(dateString: string) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    const day = date.getDate();
    const month = date.toLocaleString("en-US", {
      month: "long",
    });

    const getOrdinal = (n: number) => {
      if (n > 3 && n < 21) return "th";

      switch (n % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    };

    return `${day}${getOrdinal(day)} ${month}`;
  }

  const renderCard = (column: number) => {
    const columnItems = items.slice(
      column * 10,
      column * 10 + 10
    );

    return (
      <div
        key={column}
        className="overflow-hidden rounded-xl border border-[#DADADA] bg-[#F8FAFC] dark:border-[#474747] dark:bg-[#2a2a2a]"
      >
        <div className="h-[480px] overflow-y-auto overscroll-y-auto px-4 max-sm:px-3">
          {loading ? (
            <div className="flex h-full flex-col gap-5 py-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse gap-4 border-b border-[#DADADA] pb-5 dark:border-[#474747]"
                >
                  <div className="h-12 w-12 shrink-0 rounded-md bg-gray-200 dark:bg-[#474747]" />

                  <div className="flex flex-1 flex-col gap-3 pt-2">
                    <div className="h-4 w-full rounded bg-gray-200 dark:bg-[#474747]" />
                    <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-[#474747]" />
                    <div className="mt-1 h-3 w-1/4 rounded bg-gray-200 dark:bg-[#474747]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-red-500">
              Unable to load current affairs. Please try again later.
            </div>
          ) : columnItems.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-gray-500 dark:text-gray-400">
              No current affairs available.
            </div>
          ) : (
            columnItems.map((item, index) => (
              <article
                key={item.id}
                className={`flex items-stretch gap-4 py-5 max-sm:gap-3 ${
                  index !== columnItems.length - 1
                    ? "border-b border-[#DADADA] dark:border-[#474747]"
                    : ""
                }`}
              >
                {/* Number */}
                <div className="flex w-12 shrink-0 items-center justify-center border-r border-[#DADADA] pr-3 dark:border-[#474747] max-sm:w-9 max-sm:pr-2">
                  <span className="text-4xl font-bold text-[#007076] max-sm:text-3xl">
                    {column * 10 + index + 1}
                  </span>
                </div>

                {/* Content */}
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <Link href="/one-liner" className="group">
                    <p className="break-words text-lg font-semibold leading-7 text-[#171717] transition-colors group-hover:text-[#007076] dark:text-white max-sm:text-base max-sm:leading-6">
                      {item.content}
                    </p>
                  </Link>

                  {/* Date and Arrow */}
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-sm text-[#858585] dark:text-gray-400">
                      {formatDate(item.createdAt)}
                    </p>

                    <Link
                      href="/one-liner"
                      aria-label="View all one-liner current affairs"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007076] text-white transition-colors hover:bg-[#00585d]"
                    >
                      <FaArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white dark:bg-[#1f1f1f]">
      <div className="relative mx-auto flex w-[90%] max-w-[1400px] flex-col pb-8 md:pb-10">
        {/* Header */}
        <header className="flex items-center justify-between py-4 max-md:py-1">
          <h2 className="text-3xl font-bold dark:text-white max-md:text-2xl max-sm:w-[50%]">
            One-Liner Current Affairs
          </h2>

          <Link
            href="/one-liner"
            className="shrink-0 text-lg text-[#007076] underline max-sm:text-sm"
          >
            View All
          </Link>
        </header>

        {/* Two Column Layout */}
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left Card: Items 1–10 */}
          {renderCard(0)}

          {/* Right Card: Items 11–20 */}
          {loading || error || items.length > 10 ? (
            <div className="hidden lg:block">
              {renderCard(1)}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}