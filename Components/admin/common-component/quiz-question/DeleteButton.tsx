// /Components/client/current-affairs/EditButton.tsx
"use client";

import { MdDelete } from "react-icons/md";

export default function DeleteButton({
  quesId,
  apiPath,
  onDeleted,
}: {
  quesId: string;
  apiPath: string;
  onDeleted: () => void;
}) {
  async function handleOnDelete() {
    try {
      const res = await fetch(
        `${apiPath}?quesId=${encodeURIComponent(quesId)}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error("Failed to delete");
      }

      onDeleted(); // Trigger refresh after delete
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Something went wrong while deleting.");
    }
  }


  //  TODO: Fetch the question then parese it get image url detlte one by one and then delete the question from the database

  return (



  
    <MdDelete
      onClick={handleOnDelete}
      className="text-red-500 size-6 cursor-pointer"
    />
  );
}
