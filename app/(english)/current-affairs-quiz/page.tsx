import DeleteButton from "@/Components/client/current-affairs-quiz/DeleteButton";
import EditButton from "@/Components/client/current-affairs-quiz/EditButton";
import CurrentAffairsFilter from "@/Components/client/current-affairs-quiz/CurrentAffairsFilter";
import { NEXT_AUTH } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Image from "next/image";
import Link from "next/link";
import { FaRegCalendarMinus } from "react-icons/fa6";
import { CiClock2 } from "react-icons/ci";
import { SlCalender } from "react-icons/sl";
import { GoChevronRight } from "react-icons/go";
import db from "@/lib/db";
import QuizDashboardList from "@/Components/client/current-affairs-quiz/QuizDashboardList";

type Post = {
  id: number;
  title: string;
  slug: string;
  image: string;
  alt: string;
  topic: string;
  summary: string;
  keywords: string;
  description: string;
  editorHtml: string;
  toc: string;
  createdAt: string;
  timeToRead: string;
};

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

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    topic?: string;
    date?: string;
    limit?: string;
    mode?: "basic" | "premium";
  }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const topic = params.topic;
  const date = params.date;
  const limit = Number(params.limit) || 10;
  const mode = params.mode === "premium" ? "premium" : "basic";

  let posts: Post[] = [];
  let totalCount = 0;
  let fetchError = false;

  const totalPages = Math.ceil(totalCount / limit);
  const session = await getServerSession(NEXT_AUTH);

  const colors = [
    {
      bg: "bg-[#E9F3FF]",
      icon: "text-[#3B82F6]", // blue-ish
    },
    {
      bg: "bg-[#EBFFE4]",
      icon: "text-[#22C55E]", // green
    },
    {
      bg: "bg-[#FFF1DF]",
      icon: "text-[#F59E0B]", // orange
    },
  ];

  // A quiz manager can contain both free (basic) and premium questions.
  // Only show managers that have questions for the selected quiz type.
  const quizManagers = await db.currentAffairsQuizManager.findMany({
    where: topic ? { topic } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          basicQuizzes: true,
          premiumQuizzes: true,
        },
      },
    },
  });

  const filteredQuizzes = quizManagers.filter((quiz) =>
    mode === "basic"
      ? quiz._count.basicQuizzes > 0
      : quiz._count.premiumQuizzes > 0,
  );

  return (
    <>
      {/* Header */}
      <header className="bg-[image:var(--color-my-gradient)] ">
        <div className="flex flex-col justify-center items-center  max-md:min-h-[80px] md:min-h-[150px] mx-auto max-w-[1400px] max-sm:w-[90%] text-center">
          <h1 className="text-4xl font-bold max-sm:text-2xl">
            <p className="text-center dark:text-white">
              Current Affairs Quiz <span className="max-md:hidden"> for </span>
              <span className="text-my-green dark:text-my-green max-md:hidden">
                SSC CGL
              </span>{" "}
              <span className="max-md:hidden"> Success </span>
            </p>
          </h1>
          <p className="mt-1 text-lg max-md:text-sm text-my-text-color text-center">
            Stay Ahead with Daily Quiz{" "}
            <span className="max-md:hidden">
              {" "}
              for SSC CGL General Awareness!
            </span>
          </p>
        </div>
      </header>

      <div className="dark:bg-[#191919]">
        {/* Filter + Alert */}
        {/* <div className="flex dark:bg-[#191919] flex-row justify-between items-center mx-auto w-[90%] pt-2">
          <CurrentAffairsFilter />
          <div className="max-md:hidden">
            <p className="bg-[image:var(--color-my-yellow-alert)] dark:text-black max-lg:text-sm px-4 py-2 rounded-4xl text-center">
              New Current Affairs Just Dropped!
            </p>
          </div>
        </div> */}

        {/* Admin Button */}
        {session?.user?.role === "ADMIN" ? (
          <div className="w-[90%] dark:bg-[#191919] mx-auto m-6 max-md:hidden">
            <Link href="/admin/current-affairs-quiz-editor ">
              <div className="p-2 px-6 bg-[#007076] rounded-full text-center text-white">
                Add Current Affairs Quiz
              </div>
            </Link>
          </div>
        ) : (
          ""
        )}

        {/* Posts */}

        {/* Write code here */}
        <section className="mx-auto w-[90%] max-w-[1400px] py-6">
          {/* Free and premium quiz selectors */}
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href={{
                pathname: "/current-affairs-quiz",
                query: { mode: "basic" },
              }}
              className={`flex items-center gap-4 rounded-xl border-2 bg-white px-5 py-4 shadow-sm transition dark:bg-[#242424] ${
                mode === "basic"
                  ? "border-[#007076]"
                  : "border-transparent hover:border-[#007076]/40"
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                📖
              </span>
              <span>
                <span className="flex items-center gap-2 text-lg font-bold dark:text-white">
                  Free Quiz
                  <span className="rounded bg-[#d9f4f4] px-2 py-0.5 text-xs text-[#007076]">
                    FREE
                  </span>
                </span>
                <span className="text-sm text-my-text-color">
                  Topic-wise practice, basic quizzes and instant scores.
                </span>
              </span>
              <span
                className={`ml-auto h-5 w-5 rounded-full border-2 ${mode === "basic" ? "border-[#007076] bg-[#007076] ring-2 ring-white" : "border-gray-300"}`}
              />
            </Link>

            <Link
              href={{
                pathname: "/current-affairs-quiz",
                query: { mode: "premium" },
              }}
              className={`flex items-center gap-4 rounded-xl border-2 bg-white px-5 py-4 shadow-sm transition dark:bg-[#242424] ${
                mode === "premium"
                  ? "border-[#e4b300]"
                  : "border-transparent hover:border-[#e4b300]/40"
              }`}
            >
              <span className="text-3xl" aria-hidden="true">
                👑
              </span>
              <span>
                <span className="flex items-center gap-2 text-lg font-bold dark:text-white">
                  Premium Quiz
                  <span className="rounded bg-[#fff1a8] px-2 py-0.5 text-xs text-[#806300]">
                    PRO
                  </span>
                </span>
                <span className="text-sm text-my-text-color">
                  Advanced practice, mock tests and detailed report cards.
                </span>
              </span>
              <span
                className={`ml-auto h-5 w-5 rounded-full border-2 ${mode === "premium" ? "border-[#e4b300] bg-[#e4b300] ring-2 ring-white" : "border-gray-300"}`}
              />
            </Link>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
            {/* Left filter: All is selected until a topic is chosen. */}
            <aside className="rounded-xl bg-white p-3 shadow-sm dark:bg-[#242424]">
              <p className="px-3 pb-2 text-sm font-semibold text-gray-500">
                FILTER BY TOPIC
              </p>
              <Link
                href={{ pathname: "/current-affairs-quiz", query: { mode } }}
                className={`block rounded-lg px-3 py-2 text-sm font-semibold transition ${!topic ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
              >
                All Quizzes
              </Link>
              {/* // List of topics */}
              {quizTopics.map((item) => (
                <Link
                  key={item}
                  href={{
                    pathname: "/current-affairs-quiz",
                    query: { mode, topic: item },
                  }}
                  className={`mt-1 block rounded-lg px-3 py-2 text-sm transition ${topic === item ? "bg-[#007076] text-white" : "text-gray-700 hover:bg-[#e6f5f5] dark:text-gray-200"}`}
                >
                  {item}
                </Link>
              ))}
            </aside>
            {/* Main content */}
            <div>
              <QuizDashboardList mode={mode} />
            </div>
          </div>

      
        </section>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-4 pt-6 pb-8">
          <Link
            href={{
              pathname: "",
              query: { page: page - 1, topic, date },
            }}
            className={`px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 ${
              page === 1 ? "pointer-events-none opacity-50" : ""
            }`}
          >
            Previous
          </Link>

          <span className="text-sm dark:text-white">
            Page {page} of {totalPages}
          </span>

          <Link
            href={{
              pathname: "",
              query: { page: page + 1, topic, date },
            }}
            className={`px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 ${
              page >= totalPages ? "pointer-events-none opacity-50" : ""
            }`}
          >
            Next
          </Link>
        </div>
      </div>
    </>
  );
}
