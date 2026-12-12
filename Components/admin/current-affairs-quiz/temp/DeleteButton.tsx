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
    console.log("Deleting post with quesId:", quesId);


    const res = await fetch(
      `/api/en/current-affairs-quiz/admin?quesId=${quesId}`,
      {
        method: "DELETE",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to delete post");
    }

    onDeleted();

  } catch (error) {
    console.error("Delete failed:", error);
    alert("Something went wrong while deleting.");
  }
}
  return (
    <MdDelete
      onClick={handleOnDelete}
      className="text-red-500 size-6 cursor-pointer"
    />
  );
}
