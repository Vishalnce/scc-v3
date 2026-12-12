"use client";

import { useState } from "react";
import { MdDelete } from "react-icons/md";

type QuestionOption = { image?: string | null };

type QuestionContent = {
  questionImage?: string | null;
  options?: QuestionOption[];
  solution?: string | null;
  // Supports older question records while they still exist in the database.
  solutionImage?: string | null;
};

type Question = {
  english?: QuestionContent | null;
  hindi?: QuestionContent | null;
};

const cloudflareCdnUrl = process.env.NEXT_PUBLIC_CLOUDFLARE_CDN_URL;

const extractEditorImageUrls = (html: string | null | undefined): string[] => {
  if (!html) return [];

  const container = document.createElement("div");
  container.innerHTML = html;

  return Array.from(container.querySelectorAll("img"))
    .map((image) => image.getAttribute("src"))
    .filter((url): url is string => Boolean(url));
};

const getContentImageUrls = (content: QuestionContent | null | undefined) => {
  if (!content) return [];

  return [
    content.questionImage,
    content.solutionImage,
    ...(content.options?.map((option) => option.image) ?? []),
    ...extractEditorImageUrls(content.solution),
  ].filter((url): url is string => Boolean(url));
};

const deleteCloudflareImage = async (fileUrl: string) => {
  const deleteUrlResponse = await fetch("/api/cloudflare/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileUrl }),
  });

  if (!deleteUrlResponse.ok) {
    throw new Error(`Could not prepare deletion for ${fileUrl}`);
  }

  const { deleteUrl } = await deleteUrlResponse.json();
  if (!deleteUrl) {
    throw new Error(`Cloudflare returned no delete URL for ${fileUrl}`);
  }

  const deleteResponse = await fetch(deleteUrl, { method: "DELETE" });
  if (!deleteResponse.ok) {
    throw new Error(`Could not delete ${fileUrl} from Cloudflare`);
  }
};

export default function DeleteButton({
  quesId,
  apiPath,
  onDeleted,
}: {
  quesId: string;
  apiPath: string;
  onDeleted: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOnDelete = async () => {
    if (isDeleting) return;

    setIsDeleting(true);

    try {
      // Load the complete question before removal so English and Hindi image
      // references can be cleaned from Cloudflare first.
      const questionResponse = await fetch(
        `${apiPath}?quesId=${encodeURIComponent(quesId)}`,
      );
      if (!questionResponse.ok) {
        throw new Error("Could not load the question before deletion");
      }

      const question = (await questionResponse.json()) as Question;
      const imageUrls = [
        ...getContentImageUrls(question.english),
        ...getContentImageUrls(question.hindi),
      ];
      const cloudflareImageUrls = [
        ...new Set(
          cloudflareCdnUrl
            ? imageUrls.filter((url) => url.startsWith(cloudflareCdnUrl))
            : [],
        ),
      ];

      const cleanupResults = await Promise.allSettled(
        cloudflareImageUrls.map((url) => deleteCloudflareImage(url)),
      );
      if (cleanupResults.some((result) => result.status === "rejected")) {
        throw new Error("Could not delete every image from Cloudflare");
      }

      const deleteQuestionResponse = await fetch(
        `${apiPath}?quesId=${encodeURIComponent(quesId)}`,
        { method: "DELETE" },
      );
      if (!deleteQuestionResponse.ok) {
        throw new Error("Could not delete the question from the database");
      }

      onDeleted();
    } catch (error) {
      console.error("Question deletion failed:", error);
      alert("Could not delete the question. No database record was removed.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleOnDelete}
      disabled={isDeleting}
      aria-label="Delete question"
      className="disabled:cursor-not-allowed disabled:opacity-50"
    >
      <MdDelete className="size-6 cursor-pointer text-red-500" />
    </button>
  );
}
