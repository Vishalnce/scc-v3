/**
 * Client-side helpers for removing Cloudflare images that are no longer
 * referenced by saved editor content. Call these only from client components.
 */
export const extractImageUrls = (html: string): string[] => {
  const container = document.createElement("div");
  container.innerHTML = html;

  return Array.from(container.querySelectorAll("img"))
    .map((image) => image.getAttribute("src"))
    .filter((src): src is string => Boolean(src));
};

const deleteCloudflareImage = async (fileUrl: string) => {
  const response = await fetch("/api/cloudflare/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileUrl }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create a delete URL for ${fileUrl}`);
  }

  const { deleteUrl } = await response.json();
  if (!deleteUrl) {
    throw new Error(`Delete URL missing for ${fileUrl}`);
  }

  const deleteResponse = await fetch(deleteUrl, { method: "DELETE" });
  if (!deleteResponse.ok) {
    throw new Error(`Failed to delete image: ${fileUrl}`);
  }
};

/**
 * Deletes URLs that occur in the saved content but not in the newly saved
 * content. Cleanup failures are logged without failing the caller's save.
 */
export const deleteRemovedImageUrls = async (
  previousUrls: Iterable<string>,
  nextUrls: Iterable<string>,
) => {
  const nextUrlSet = new Set(nextUrls);
  const removedUrls = [...new Set(previousUrls)].filter(
    (url) => !nextUrlSet.has(url),
  );

  const results = await Promise.allSettled(
    removedUrls.map((url) => deleteCloudflareImage(url)),
  );

  results.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(
        `Failed to delete removed image: ${removedUrls[index]}`,
        result.reason,
      );
    }
  });
};
