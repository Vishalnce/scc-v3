import ParentComponent from "@/Components/admin/current-affairs/ParentComponent";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

// This is the current-affairs editor page.
export default async function AdminEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  let post = undefined;
  let editPostId = null;
  const slug = (await searchParams).slug;

  if (slug) {
    const requestHeaders = await headers();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL!;
    const response = await fetch(
      `${baseUrl}/api/en/current-affairs/admin?slug=${encodeURIComponent(slug)}`,
      {
        headers: { cookie: requestHeaders.get("cookie") || "" },
        cache: "no-store",
      },
    );

    if (response.status === 404) return notFound();
    if (!response.ok) throw new Error("Failed to fetch current-affairs post");

    const data = await response.json();
    post = data.post;
  }

  editPostId = post?.id || null;

  return <ParentComponent post={post} editPostId={editPostId} />;
}
