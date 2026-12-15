
import QuizWrapper from "@/Components/admin/quiz-editor/QuizWrapper";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export default async function AdminEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  let post = undefined;
  const id = Number((await searchParams).id);

  if (Number.isInteger(id) && id > 0) {
    const requestHeaders = await headers();
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL!}/api/en/quiz/admin`,
      {
        headers: { cookie: requestHeaders.get("cookie") || "" },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch quizzes");
    }

    const quizzes = await response.json();
    post = quizzes.find((quiz: { id: number }) => quiz.id === id);

    if (!post) return notFound();
  }

  return <QuizWrapper post={post} editId={post?.id} />;


}
