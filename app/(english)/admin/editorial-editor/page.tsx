
import EditorialParentComponent from "@/Components/admin/editorial/EditorialParentComponent";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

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
      `${baseUrl}/api/en/editorial/admin?slug=${encodeURIComponent(slug)}`,
      {
        headers: { cookie: requestHeaders.get("cookie") || "" },
        cache: "no-store",
      },
    );

    if (response.status === 404) return notFound();
    if (!response.ok) throw new Error("Failed to fetch editorial");

    const data = await response.json();
    post = data.post;
    editPostId = post?.id || null;
  }

  return <EditorialParentComponent post={post} editPostId={editPostId} />;
}
