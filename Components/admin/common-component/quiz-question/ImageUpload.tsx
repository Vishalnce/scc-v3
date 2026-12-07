"use client";

import { useState } from "react";

type ImageUploadProps = {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
  placeholder?: string;
};

export default function ImageUpload({
  label,
  value,
  onChange,
  placeholder = "Choose an image",
}: ImageUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const upload = async () => {
    if (!file) return alert("Select an image first.");
    setLoading(true);

    try {
      const response = await fetch("/api/cloudflare/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, fileType: file.type }),
      });
      const { uploadUrl, fileUrl } = await response.json();
      if (!response.ok || !uploadUrl || !fileUrl) throw new Error("Upload URL was not created");

      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadResponse.ok) throw new Error("Image upload failed");

      onChange(fileUrl);
      setFile(null);
    } catch (error) {
      console.error(error);
      alert("Could not upload the image.");
    } finally {
      setLoading(false);
    }
  };

  const remove = async () => {
    if (!value) return;
    setLoading(true);

    try {
      const response = await fetch("/api/cloudflare/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: value }),
      });
      const { deleteUrl } = await response.json();
      if (!response.ok || !deleteUrl) throw new Error("Delete URL was not created");

      const deleteResponse = await fetch(deleteUrl, { method: "DELETE" });
      if (!deleteResponse.ok) throw new Error("Image delete failed");

      onChange(null);
    } catch (error) {
      console.error(error);
      alert("Could not remove the image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">{label}</label>
      {!value ? (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
            className="max-w-full rounded border p-2"
          />
          <button type="button" disabled={loading || !file} onClick={upload} className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50">
            {loading ? "Uploading..." : placeholder}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <img src={value} alt={label} className="h-32 w-48 rounded border object-cover" />
          <button type="button" disabled={loading} onClick={remove} className="text-sm text-red-600 disabled:opacity-50">
            {loading ? "Removing..." : "Remove image"}
          </button>
        </div>
      )}
    </div>
  );
}
