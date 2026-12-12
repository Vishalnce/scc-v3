"use client";

import { useRouter } from "next/navigation";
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
 * Recursively scans the complete API response. This covers the main editor,
 * every premium editor section, and every English/Hindi quiz JSON object
 * without relying on a fixed list of individual image fields.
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

export default function DeleteButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleOnDelete = async () => {
    if (loading) return;

    const confirmDelete = confirm(
      "Are you sure you want to permanently delete this current-affairs post and all of its related content?",
    );
    if (!confirmDelete) return;

    setLoading(true);

    try {
      // Includes quizzes, premium quizzes, and all four premium text sections.
      const postResponse = await fetch(
        `/api/en/current-affairs/admin?slug=${encodeURIComponent(slug)}`,
      );
      if (!postResponse.ok) {
        throw new Error("Could not load the post before deletion");
      }

      const { post } = (await postResponse.json()) as { post: unknown };
      const allImageUrls = [...new Set(collectImageUrls(post))];

      if (!cloudflareCdnUrl && allImageUrls.length > 0) {
        throw new Error("NEXT_PUBLIC_CLOUDFLARE_CDN_URL is not configured");
      }

      // Local paths and third-party URLs are not Cloudflare R2 files, so only
      // URLs beneath the configured Cloudflare CDN are eligible for removal.
      const cloudflareImageUrls = cloudflareCdnUrl
        ? allImageUrls.filter((url) => url.startsWith(cloudflareCdnUrl))
        : [];

      const cleanupResults = await Promise.allSettled(
        cloudflareImageUrls.map((url) => deleteCloudflareImage(url)),
      );
      if (cleanupResults.some((result) => result.status === "rejected")) {
        throw new Error("Could not delete every Cloudflare image");
      }

      // The database relation cascades remove quiz and premium rows only after
      // all of their Cloudflare assets have been cleaned successfully.
      const deleteResponse = await fetch(
        `/api/en/current-affairs/admin?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      if (!deleteResponse.ok) {
        throw new Error("Could not delete the current-affairs post");
      }

      router.push("/current-affairs/");
      router.refresh();
    } catch (error) {
      console.error("Current-affairs deletion failed:", error);
      alert("Could not delete the post. Its database record was kept.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleOnDelete}
      disabled={loading}
      aria-label="Delete current-affairs post"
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
