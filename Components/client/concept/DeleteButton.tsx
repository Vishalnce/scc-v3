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

// Scans the concept article, all premium text sections, and English/Hindi quiz
// JSON recursively, so new image fields do not need a separate delete rule.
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

async function deleteCloudflareImage(fileUrl: string) {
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
}

export default function DeleteButton({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  async function handleOnDelete() {
    if (loading) return;

    const confirmed = confirm(
      "Are you sure you want to permanently delete this concept and all related content?",
    );
    if (!confirmed) return;

    setLoading(true);

    try {
      const postResponse = await fetch(
        `/api/en/concept/admin?slug=${encodeURIComponent(slug)}`,
      );
      if (!postResponse.ok) {
        throw new Error("Could not load the concept before deletion");
      }

      const { post } = (await postResponse.json()) as { post: unknown };
      const allImageUrls = [...new Set(collectImageUrls(post))];

      if (!cloudflareCdnUrl && allImageUrls.length > 0) {
        throw new Error("NEXT_PUBLIC_CLOUDFLARE_CDN_URL is not configured");
      }

      const cloudflareImageUrls = cloudflareCdnUrl
        ? allImageUrls.filter((url) => url.startsWith(cloudflareCdnUrl))
        : [];

      const cleanupResults = await Promise.allSettled(
        cloudflareImageUrls.map((url) => deleteCloudflareImage(url)),
      );
      if (cleanupResults.some((result) => result.status === "rejected")) {
        throw new Error("Could not delete every Cloudflare image");
      }

      const deleteResponse = await fetch(
        `/api/en/concept/admin?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      if (!deleteResponse.ok) {
        throw new Error("Could not delete the concept");
      }

      const currentParams = searchParams.toString();
      router.push(currentParams ? `/concept?${currentParams}` : "/concept");
      router.refresh();
    } catch (error) {
      console.error("Concept deletion failed:", error);
      alert("Could not delete the concept. Its database record was kept.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleOnDelete}
      disabled={loading}
      aria-label="Delete concept"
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
