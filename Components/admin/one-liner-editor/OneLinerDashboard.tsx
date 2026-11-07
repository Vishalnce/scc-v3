"use client";

import React, { useState, useEffect, useCallback } from "react";
import EditButton from "./EditOneLiner";
import DeleteButton from "./DeleteOneLiner";

type Liner = {
  id: number;
  content: string;
  createdAt: string;
};

type LinerResponse = {
  contents: Liner[];
  totalPages: number;
};

function OneLinerDashboard() {
  const [liners, setLiners] = useState<Liner[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLiners = useCallback(async () => {
    try {
      setLoading(true);

      const limit = 100;
      let page = 1;
      let allLiners: Liner[] = [];
      let totalPages = 1;

      do {
        const res = await fetch(
          `/api/en/one-liner/client?limit=${limit}&page=${page}`
        );

        if (!res.ok) {
          throw new Error("Failed to fetch one-liners");
        }

        const data: LinerResponse = await res.json();

        allLiners = [...allLiners, ...(data.contents || [])];
        totalPages = data.totalPages || 1;
        page++;
      } while (page <= totalPages);

      setLiners(allLiners);
    } catch (error) {
      console.error("Error fetching one-liners:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiners();
  }, [fetchLiners]);

  return (
    <div className="mx-auto mt-4 w-[90%] rounded-md bg-white p-4 shadow-sm dark:bg-[#1f1f1f]">
      {/* Header */}
      <div className="my-4 flex items-center justify-between">
        <h2
          className="text-xl font-bold text-my-text-color dark:text-white"
          aria-label="One-Liner Current Affairs"
        >
          One-Liner Current Affairs
        </h2>

        <p className="text-sm text-gray-500" aria-label="Total one-liners">
          {liners.length} Total
        </p>
      </div>

      {/* Content List */}
      <div>
        {loading ? (
          <p className="py-6 text-center text-gray-500">
            Loading one-liners...
          </p>
        ) : liners.length === 0 ? (
          <p className="py-6 text-center text-gray-500">
            No one-liners found.
          </p>
        ) : (
          liners.map((item) => (
            <div
              key={item.id}
              className="m-2 flex flex-row justify-between gap-3 rounded-md bg-[#FAFCFC] p-2 dark:bg-[#2a2a2a]"
            >
              <p className="min-w-0 flex-1 break-words p-2 dark:text-white">
                {item.content}
              </p>

              <div className="flex shrink-0 flex-row items-center gap-4 p-2">
                <EditButton id={item.id} />
                <DeleteButton id={item.id} onDelete={fetchLiners} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default OneLinerDashboard;