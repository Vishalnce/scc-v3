// /Components/client/current-affairs/EditButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { MdDelete } from "react-icons/md";
import { deleteImage } from "@/Components/admin/shared-admin-code/DeleteURL";
import { extractImages } from "@/Components/admin/shared-admin-code/ExtractHTML"; 
export default function DeleteButton({
  quesId,
  onDeleted,
}: {
  quesId: string;
  onDeleted: () => void;
}) {
  const router = useRouter();


async function handleOnDelete() {
  try {
    if (!confirm("Are you sure you want to delete this question?")) {
      return;
    }

    const res = await fetch(
      `/api/en/current-affairs-quiz-question/admin?quesId=${encodeURIComponent(quesId)}`,
      {
        method: "DELETE",
      }
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.error || "Failed to delete question");
    }

    onDeleted();
  } catch (error) {
    console.error("Delete failed:", error);
    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong while deleting."
    );
  }
}

  return (
    <MdDelete
      onClick={handleOnDelete}
      className="text-red-500 size-6 cursor-pointer"
    />
  );
}
