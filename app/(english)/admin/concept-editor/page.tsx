import ParentComponent from "@/Components/admin/concept/ParentComponent";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export default async function AdminEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  let post = undefined;
  let error: string | null = null;
  let isMissing = false;
  const slug = (await searchParams).slug;

  if (slug) {
    try {
      const requestHeaders = await headers();
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;

      if (!baseUrl) {
        throw new Error("NEXT_PUBLIC_SITE_URL is not configured");
      }

      const response = await fetch(
        `${baseUrl}/api/en/concept/admin?slug=${encodeURIComponent(slug)}`,
        {
          headers: { cookie: requestHeaders.get("cookie") || "" },
          cache: "no-store",
        },
      );

      if (response.status === 404) {
        isMissing = true;
      } else if (!response.ok) {
        throw new Error(`Failed to fetch concept (${response.status})`);
      } else {
        const data = await response.json();
        if (!data?.post) {
          throw new Error("Concept API returned no post data");
        }

        post = data.post;
      }
    } catch (fetchError) {
      console.error("Failed to load concept editor data:", fetchError);
      error = "Unable to load this concept. Please try again.";
    }
  }

  if (isMissing) return notFound();

  if (error) {
    return (
      <main className="p-6" role="alert">
        <h1 className="text-xl font-semibold">Concept could not be loaded</h1>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </main>
    );
  }

  return <ParentComponent post={post} editPostId={post?.id ?? null} />;
}
