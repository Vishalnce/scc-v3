"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { MdDelete } from "react-icons/md";
import { useState } from "react";

const cloudflareCdnUrl = process.env.NEXT_PUBLIC_CLOUDFLARE_CDN_URL;

const extractHtmlImageUrls = (html: string): string[] => {
  const container = document.createElement("div");
  container.innerHTML = html;

  return Array.from(container.querySelectorAll("img"))
    .map((image) => image.getAttribute("src"))
    .filter((url): url is string => Boolean(url));
};

/**
 * Scans every English/Hindi basic and premium quiz JSON object, so image
 * cleanup does not depend on a fixed quiz JSON shape.
 */
const collectImageUrls = (value: unknown, fieldName = ""): string[] => {
  if (typeof value === "string") {
    const htmlImageUrls = extractHtmlImageUrls(value);
    const isImageField = fieldName.toLowerCase().includes("image");

    return isImageField ? [value, ...htmlImageUrls] : htmlImageUrls;
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => collectImageUrls(item));
  }

  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) =>
      collectImageUrls(item, key),
    );
  }

  return [];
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

export default function DeleteButton({ id }: { id: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const handleOnDelete = async () => {
    if (loading) return;

    const confirmDelete = confirm(
      "Are you sure you want to permanently delete this quiz and all of its basic and premium questions?",
    );
    if (!confirmDelete) return;

    setLoading(true);

    try {
      const parentId = encodeURIComponent(String(id));
      const [basicResponse, premiumResponse] = await Promise.all([
        fetch(
          `/api/en/current-affairs-quiz/admin/quiz/Basic?parentId=${parentId}`,
        ),
        fetch(
          `/api/en/current-affairs-quiz/admin/quiz/Premium?parentId=${parentId}`,
        ),
      ]);

      if (!basicResponse.ok || !premiumResponse.ok) {
        throw new Error("Could not load quiz questions before deletion");
      }

      const [basicQuizzes, premiumQuizzes] = (await Promise.all([
        basicResponse.json(),
        premiumResponse.json(),
      ])) as [unknown[], unknown[]];

      const allImageUrls = [
        ...new Set(collectImageUrls([...basicQuizzes, ...premiumQuizzes])),
      ];

      if (!cloudflareCdnUrl && allImageUrls.length > 0) {
        throw new Error("NEXT_PUBLIC_CLOUDFLARE_CDN_URL is not configured");
      }

      // Do not send local paths or third-party image URLs to the R2 endpoint.
      const cloudflareImageUrls = cloudflareCdnUrl
        ? allImageUrls.filter((url) => url.startsWith(cloudflareCdnUrl))
        : [];

      const cleanupResults = await Promise.allSettled(
        cloudflareImageUrls.map((url) => deleteCloudflareImage(url)),
      );
      if (cleanupResults.some((result) => result.status === "rejected")) {
        throw new Error("Could not delete every Cloudflare image");
      }

      // Deleting the manager cascades to its basicQuizzes and premiumQuizzes.
      const deleteResponse = await fetch(
        `/api/en/current-affairs-quiz/admin?id=${encodeURIComponent(String(id))}`,
        { method: "DELETE" },
      );
      if (!deleteResponse.ok) {
        throw new Error("Could not delete the current-affairs quiz");
      }

      const currentParams = searchParams.toString();
      router.push(
        currentParams
          ? `/current-affairs-quiz?${currentParams}`
          : "/current-affairs-quiz",
      );
      router.refresh();
    } catch (error) {
      console.error("Current-affairs quiz deletion failed:", error);
      alert("Could not delete the quiz. Its database record was kept.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleOnDelete}
      disabled={loading}
      aria-label="Delete current-affairs quiz"
      className="disabled:cursor-not-allowed"
    >
      <MdDelete
        className={`size-6 transition ${
          loading
            ? "animate-pulse cursor-not-allowed text-gray-400"
            : "cursor-pointer text-red-500 hover:text-red-600"
        }`}
      />
    </button>
  );
}
