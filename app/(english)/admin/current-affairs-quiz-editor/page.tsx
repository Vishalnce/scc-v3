
import ParentComponent from "@/Components/admin/current-affairs-quiz/ParentComponent";
import db from "@/lib/db";
import { notFound } from "next/navigation";

export default async function AdminEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;

  let post = null;

  if (id) {
    post = await db.currentAffairsQuizPost.findUnique({
      where: { id },
      include: {
        currentAffairsQuizzes: true,
      },
    });

    if (!post) {
      notFound();
    }
  }

  const editPostId = post?.id ?? null;

  return (
    <ParentComponent
      post={post}
      editPostId={editPostId}
    />
  );
}
