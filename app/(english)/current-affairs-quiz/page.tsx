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

async function fetchPosts(
  page: number = 1,
  limit: number = 10,
  topic?: string,
  date?: string,
): Promise<{ posts: Post[]; totalCount: number }> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (topic) params.append("topic", topic);
  if (date) params.append("date", date);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/en/current-affairs-quiz/client?${params.toString()}`,
    {
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch posts");
  }

  return res.json();
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    topic?: string;
    date?: string;
    limit?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const topic = params.topic;
  const date = params.date;
  const limit = Number(params.limit) || 10;

  let posts: Post[] = [];
  let totalCount = 0;
  let fetchError = false;

  try {
    const data = await fetchPosts(page, limit, topic, date);
    posts = data.posts;
    totalCount = data.totalCount;
  } catch (error) {
    fetchError = true;
  }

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
            Stay Ahead with Daily Quiz {" "}
            <span className="max-md:hidden">
              {" "}
             for SSC CGL General Awareness!
            </span>
          </p>
        </div>
      </header>

      <div className="dark:bg-[#191919]">
        {/* Filter + Alert */}
        <div className="flex dark:bg-[#191919] flex-row justify-between items-center mx-auto w-[90%] pt-2">
          <CurrentAffairsFilter />
          <div className="max-md:hidden">
            <p className="bg-[image:var(--color-my-yellow-alert)] dark:text-black max-lg:text-sm px-4 py-2 rounded-4xl text-center">
              New Current Affairs Just Dropped!
            </p>
          </div>
        </div>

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

        <div className="flex flex-wrap justify-between w-[90%] mx-auto gap-9">
          {posts.map((post: any, index: number) => {
            const color = colors[index % colors.length];

            return (
              <div
                key={post.id}
                className="flex flex-col w-full md:w-[30%] rounded-2xl bg-white dark:bg-[#242424]
          shadow-[0_0_6px_rgba(0,0,0,0.2)] dark:shadow-[0_0_8px_rgba(0,0,0,0.5)]
          hover:-translate-y-2 hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)]
          dark:hover:shadow-[0_10px_25px_rgba(0,0,0,0.45)]
          transition-all duration-300 ease-out"
              >
                {/* Header */}
                <div
                  className={`flex flex-col items-start ${color.bg} dark:bg-[#303030]
            px-6 md:px-8 pt-4 rounded-t-2xl min-h-[110px]`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className="bg-[#FFFFFF80] dark:bg-[#ffffff15] text-xs md:text-sm
              px-3 rounded-full py-1 inline-block capitalize
              text-gray-800 dark:text-gray-200 whitespace-nowrap"
                    >
                      {post.topic}
                    </p>

                    
                  </div>

                  <p
                    className="text-lg font-bold py-4 line-clamp-2
            text-gray-900 dark:text-white"
                  >
                    {post.title}
                  </p>
                </div>

                {/* Footer */}
                <div
                  className="flex flex-row flex-wrap items-center gap-4 relative
          bg-white dark:bg-[#242424] py-5 px-6 md:px-8 rounded-b-2xl"
                >
                  {/* Date */}
                  <div className="flex items-center gap-2 text-my-text-color dark:text-gray-300">
                    <SlCalender />
                    <p>
                      <span className="md:hidden">
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>

                      <span className="hidden md:inline">
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </p>
                  </div>

                  {/* Time limit */}
                  <div
                    className="flex items-center gap-1 whitespace-nowrap
            text-my-text-color dark:text-gray-300"
                  >
                    <CiClock2 />
                    <p>{Math.ceil(post.timeLimit)} Min</p>
                  </div>

                  {/* Floating arrow */}
                  <Link
                    href={{
                      pathname: `/current-affairs-quiz-test/${post.id}`,
                     
                    }}
                    aria-label={`Start quiz: ${post.title}`}
                    className="absolute -top-5 right-6 md:right-8 p-2
              bg-white dark:bg-[#303030]
              shadow-[0_0_6px_rgba(0,0,0,0.2)]
              dark:shadow-[0_0_6px_rgba(0,0,0,0.6)]
              rounded-full"
                  >
                    <GoChevronRight
                      className={`my-auto size-6 ${color.icon}`}
                    />
                  </Link>
                </div>

                {/* Admin controls */}
                {session?.user?.role === "ADMIN" && (
                  <div
                    className="flex flex-row items-center justify-around
            py-3 border-t border-gray-100 dark:border-gray-700
            max-md:hidden"
                  >
                    <EditButton id={post.id} />
                    <DeleteButton id={post.id} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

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
