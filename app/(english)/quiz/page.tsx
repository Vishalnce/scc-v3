import Link from "next/link";
import { getServerSession } from "next-auth";
import { NEXT_AUTH } from "@/lib/auth";
import QuizBrowser from "@/Components/client/quiz/QuizBrowser";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
    subject?: string;
    topic?: string;
    category?: string;
    date?: string;
    limit?: string;
  }>;
}) {
  const params = await searchParams;
  const session = await getServerSession(NEXT_AUTH);
  const isAdmin = session?.user?.role === "ADMIN";
  return (
    <>
      <header className="bg-[image:var(--color-my-gradient)]">
        <div className="mx-auto flex min-h-[150px] max-w-[1400px] flex-col items-center justify-center text-center max-sm:w-[90%]">
          <h1 className="text-4xl font-bold dark:text-white max-sm:text-2xl">
            Elevate Your SSC CGL Success with{" "}
            <span className="text-my-green">Expert Quizzes</span>
          </h1>
          <p className="mt-1 text-lg text-my-text-color max-md:text-sm">
            Practice smarter with quizzes tailored to your strengths and
            weaknesses.
          </p>
        </div>
      </header>
      <div className="dark:bg-[#191919]">
        <div className="mx-auto w-[90%] max-w-[1400px] py-6">
          {isAdmin && (
            <Link
              href="/admin/quiz-editor"
              className="inline-flex rounded-full bg-[#007076] p-2 px-6 text-white"
            >
              Add Quiz
            </Link>
          )}
          <section className="py-6">
            <QuizBrowser
              initialMode={params.mode === "premium" ? "premium" : "basic"}
              subject={params.subject}
              topic={params.topic}
              category={params.category}
              date={params.date}
              limit={Number(params.limit) || 10}
              isAdmin={isAdmin}
            />
          </section>
        </div>
      </div>
    </>
  );
}
