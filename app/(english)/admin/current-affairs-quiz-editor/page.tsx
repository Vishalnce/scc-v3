import ParentComponent from "@/Components/admin/current-affairs-quiz/ParentComponent";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const id = Number((await searchParams).id);
  let editId: number | null = null;

  if (Number.isInteger(id) && id > 0) {
    const requestHeaders = await headers();
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL!}/api/en/current-affairs-quiz/admin?id=${id}`,
      {
        headers: { cookie: requestHeaders.get("cookie") || "" },
        cache: "no-store",
      },
    );

    if (response.status === 404) return notFound();
    if (!response.ok) {
      throw new Error("Failed to fetch current-affairs quiz manager");
    }

    const { quizManager } = await response.json();
    editId = quizManager.id;
  }

  return <ParentComponent editId={editId} />;
}
