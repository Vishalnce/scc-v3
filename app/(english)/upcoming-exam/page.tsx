import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth";

import { NEXT_AUTH } from "@/lib/auth";
import DeleteButton from "@/Components/client/upcoming-exam/DeleteButton";
import EditButton from "@/Components/client/upcoming-exam/EditButton";
import UpcomingExamCard from "@/Components/client/upcoming-exam/UpcomingExamCard";
import UpcomingExamFilters from "@/Components/client/upcoming-exam/UpcomingExamFilters";

type UpcomingExam = {
  id: number;
  title: string;
  fullName: string;
  slug: string;
  year: number;
  status: string;
  notificationDate: string | null;
  applicationStartDate: string | null;
  applicationLastDate: string | null;
  examStartDate: string | null;
  examEndDate: string | null;
  examDateText: string | null;
  eligibility: string;
  selectionProcess: string[];
};

type SearchParams = {
  page?: string;
  limit?: string;
  search?: string;
  year?: string;
  status?: string;
};

async function fetchUpcomingExams(params: SearchParams) {
  const query = new URLSearchParams({
    page: params.page || "1",
    limit: params.limit || "10",
  });

  if (params.search) query.set("search", params.search);
  if (params.year) query.set("year", params.year);
  if (params.status) query.set("status", params.status);

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/en/upcoming-exam/client?${query}`,
    { cache: "no-store" },
  );

  if (!response.ok) throw new Error("Failed to fetch upcoming exams");
  return response.json() as Promise<{
    posts: UpcomingExam[];
    totalCount: number;
    totalPages: number;
  }>;
}

export default async function UpcomingExamPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(Number(params.page) || 1, 1);
  const limit = Number(params.limit) || 10;
  const { posts, totalCount, totalPages } = await fetchUpcomingExams({
    ...params,
    page: String(page),
    limit: String(limit),
  });
  const session = await getServerSession(NEXT_AUTH);
  const isAdmin = session?.user?.role === "ADMIN";

  const pageQuery = (nextPage: number) => ({
    page: nextPage,
    ...(params.search ? { search: params.search } : {}),
    ...(params.year ? { year: params.year } : {}),
    ...(params.status ? { status: params.status } : {}),
  });

  return (
    <main className="min-h-screen bg-slate-50 pb-12">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="relative min-h-[168px] overflow-hidden rounded-2xl border border-slate-100 bg-[#f4fbff] text-slate-950">
          <div className="absolute inset-y-0 right-0 hidden w-[42%] lg:block">
            <Image
              src="/images/ssc-headquarters.jpg"
              alt="Staff Selection Commission headquarters"
              fill
              priority
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f4fbff] via-[#f4fbff]/45 to-transparent" />
          </div>

          <div className="relative flex min-h-[168px] items-center px-6 py-5 sm:px-10">
            <div className="hidden shrink-0 sm:block">
              <Image
                src="/images/ssc-emblem.png"
                alt="Staff Selection Commission emblem"
                width={150}
                height={150}
                className="h-[132px] w-[132px] object-contain"
              />
            </div>
            <div className="hidden h-24 w-px shrink-0 bg-slate-400 sm:mx-7 sm:block" />
            <div className="max-w-2xl">
              <h1 className="text-3xl font-bold tracking-tight text-[#073f43] sm:text-5xl">
                Upcoming SSC Exams 
              </h1>
              <p className="mt-2 text-base leading-7 text-slate-600 sm:text-xl">
                Track notifications, application deadlines and exam dates for
                all major Staff Selection Commission examinations.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <UpcomingExamFilters
            search={params.search}
            year={params.year}
            status={params.status}
          />
        </div>

        <div className="mt-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-950">
              SSC Examination Schedule
            </h2>
            <p className="mt-1 text-slate-600">
              {totalCount} examination{totalCount === 1 ? "" : "s"} found
            </p>
          </div>

          {isAdmin && (
            <Link
              href="/admin/upcoming-exam-editor"
              className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
            >
              Add upcoming exam
            </Link>
          )}
        </div>

        <div className="mt-5 space-y-4">
          {posts.length ? (
            posts.map((exam, index) => (
              <div key={exam.id}>
                <UpcomingExamCard exam={exam} colorIndex={index} />
                {isAdmin && (
                  <div className="flex justify-end gap-3 px-3 pt-3">
                    <EditButton slug={exam.slug} />
                    <DeleteButton slug={exam.slug} />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-slate-600">
              No upcoming exams match your search.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <nav
            className="mt-8 flex items-center justify-center gap-4"
            aria-label="Pagination"
          >
            <Link
              href={{ pathname: "/upcoming-exam", query: pageQuery(page - 1) }}
              className={`rounded-lg border px-4 py-2 font-medium ${page === 1 ? "pointer-events-none border-slate-200 text-slate-400" : "border-teal-700 text-teal-800 hover:bg-teal-50"}`}
            >
              Previous
            </Link>
            <span className="text-sm font-medium text-slate-600">
              Page {page} of {totalPages}
            </span>
            <Link
              href={{ pathname: "/upcoming-exam", query: pageQuery(page + 1) }}
              className={`rounded-lg border px-4 py-2 font-medium ${page >= totalPages ? "pointer-events-none border-slate-200 text-slate-400" : "border-teal-700 text-teal-800 hover:bg-teal-50"}`}
            >
              Next
            </Link>
          </nav>
        )}
      </section>
    </main>
  );
}
