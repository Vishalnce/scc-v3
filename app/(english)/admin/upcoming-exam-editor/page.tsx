import PostFormUpcomingExam from "@/Components/admin/upcoming-exam-main/PostFormUpcomingExam";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export default async function AdminEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  let post = undefined;
  const slug = (await searchParams).slug;
  if (slug) {
    const requestHeaders = await headers();
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL!}/api/en/upcoming-exam/admin?slug=${encodeURIComponent(slug)}`,
      {
        headers: { cookie: requestHeaders.get("cookie") || "" },
        cache: "no-store",
      },
    );

    if (response.status === 404) return notFound();
    if (!response.ok) throw new Error("Failed to fetch upcoming exam");

    const data = await response.json();
    post = data.post;
  }

  return <PostFormUpcomingExam post={post} />;
}
