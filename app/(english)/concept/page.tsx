import ConceptBrowser from "@/Components/client/concept/ConceptBrowser";
import { getServerSession } from "next-auth";
import { NEXT_AUTH } from "@/lib/auth";
import Link from "next/link";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    topic?: string;
    category?: string;
    subject?: string;
    date?: string;
    limit?: string;
    mode?: string;
  }>;
}) {
  const params = await searchParams;
  const session = await getServerSession(NEXT_AUTH);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <>
      <header className="bg-[image:var(--color-my-gradient)]">
        <div className="mx-auto flex min-h-[80px] max-w-[1400px] flex-col items-center justify-center text-center max-sm:w-[90%] md:min-h-[150px]">
          <h1 className="text-4xl font-bold dark:text-white max-sm:text-2xl">
            Concepts <span className="max-md:hidden">for </span>
            <span className="text-my-green">SSC CGL</span>
            <span className="max-md:hidden"> Success</span>
          </h1>
          <p className="mt-1 text-center text-lg text-my-text-color max-md:text-sm">
            Master important topics with clear explanations and practice.
          </p>
        </div>
      </header>

      <div className="dark:bg-[#191919]">
        {isAdmin && (
          <div className="mx-auto w-[90%] py-6 dark:bg-[#191919] max-md:hidden">
            <Link
              href="/admin/concept-editor"
              className="inline-flex rounded-full bg-[#007076] p-2 px-6 text-center text-white"
            >
              Add Concept
            </Link>
          </div>
        )}

        <section className="mx-auto w-[90%] max-w-[1400px] py-6">
          <ConceptBrowser
            initialTopic={params.topic}
            initialMode={params.mode === "premium" ? "premium" : "basic"}
            category={params.category}
            subject={params.subject}
            date={params.date}
            limit={Number(params.limit) || 10}
            isAdmin={isAdmin}
          />
        </section>
      </div>
    </>
  );
}
