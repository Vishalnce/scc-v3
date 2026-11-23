"use client";
import SignUpForm from "@/Components/ui/client/signup/EmailSendForCreate";
import SignInModal from "@/Components/ui/client/signin/SignInModal";
import { useSession } from "next-auth/react";
import React, { useRef, useState } from "react";
import { FaRegCommentDots } from "react-icons/fa";

type Props = {
  parentType: "postId" | "conceptId" | "quizId" | "blogId" | "linerId";
  parentId: number | undefined;
  onSuccess: () => void;
};

export default function CommentForm({
  parentType,
  parentId,
  onSuccess,
}: Props) {
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const { data: session, status } = useSession();

  const [isModalOpen, setIsModalOpen] = useState(false);

  async function handleSubmit() {
    try {
      if (!parentId) return;

      // ✅ Check authentication before submit
      if (!session) {
        setIsModalOpen(true);
        return;
      }

      const email = session?.user?.email;
      const name = session?.user?.name;
      const comment = contentRef.current?.value;

      const res = await fetch(
        `/api/en/comment/client?${parentType}=${parentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: name, email: email, content: comment }),
        },
      );

      if (!res.ok) {
        throw new Error("Failed to submit comment");
      }
      const data = await res.json();
      console.log("Comment saved:", data);
      if (contentRef.current) contentRef.current.value = "";
      // Here you can call your API to save the comment
      // After success:
      onSuccess();
    } catch (error) {
      console.log("Eroor while save the Comment form ", error);
    }
  }

  return (
    <>
      <div className="bg-white dark:bg-black pt-4  ">
        <div className="w-[90%] mx-auto  flex flex-col border-2 border-[#E6F1F1]  dark:bg-[#313131] dark:border-[#E6F1F1] rounded-2xl px-7 py-8">
          {/* icon and heading */}

          {/* inpur box and form  */}

          <div className="flex flex-col gap-2 pb-4">
            <textarea
              rows={4}
              placeholder="Write your comment here..."
              className="py-2 pt-4 px-5 border-2 rounded-2xl bg-[#F4F4FC] text-my-text-color focus:outline-none border-none dark:bg-[#313131]"
              ref={contentRef}
            />

            <div className="mt-2  w-full">
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-[#007076]  rounded-full text-white border-2 border-[#007076] w-full "
              >
                Submmit
              </button>
            </div>
          </div>
        </div>

        <div>
          {/* Modal for login/signup */}
          {isModalOpen && <SignInModal onClose={() => setIsModalOpen(false)} />}
        </div>
      </div>
    </>
  );
}
