import { useSession } from "next-auth/react";
import Link from "next/link";
import { AiOutlineThunderbolt } from "react-icons/ai";
import { TbArrowRight, TbClipboardText } from "react-icons/tb";

type Props = {
  total: number;
  onStart: () => void;
};

export default function QuizIntro({ total, onStart }: Props) {
  const { data: session } = useSession();
  return (
    <div className="my-4 w-full max-w-4xl rounded-3xl border border-[#EAEAEA] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.1)] dark:border-[#2A2A2A] dark:bg-[#141212] dark:text-white sm:p-8 lg:p-10">
      <div className="flex items-start justify-between gap-2 sm:gap-5">
        <div className="flex min-w-0 items-center gap-3 text-left sm:gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#047077] shadow-sm sm:h-20 sm:w-20">
            <AiOutlineThunderbolt className="size-8 text-white sm:size-11" />
          </div>

          <div className="min-w-0">
            <p className="text-xl font-bold leading-tight sm:text-4xl">Quick Quiz</p>
            <p className="mt-1 text-xs text-[#6F6F6F] dark:text-gray-300 sm:text-lg">
              Test your knowledge in minutes
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#B7F0D2] bg-[#DDFBEA] px-3 py-1.5 text-[#087A3B] dark:bg-[#164C2E] dark:text-[#8AF0B4] sm:gap-2 sm:px-4 sm:py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#11C352] sm:h-3 sm:w-3" aria-hidden="true" />
          <span className="text-sm font-semibold sm:text-base">Live</span>
        </div>
      </div>

<div className="my-6 rounded-2xl bg-[#F5F9FA] p-4 dark:bg-[#1D2223] sm:p-5">
  <div className="flex items-center gap-4">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E2F2F3] text-[#047077] dark:bg-[#263F40] dark:text-[#63C5CA] sm:h-14 sm:w-14">
      <TbClipboardText className="size-6 sm:size-7" aria-hidden="true" />
    </div>

    <div>
      <p className="text-2xl font-bold leading-tight text-[#171717] dark:text-white sm:text-3xl">
        {total}
      </p>
      <p className="mt-1 text-sm font-medium text-[#6F6F6F] dark:text-gray-300 sm:text-base">
        Questions
      </p>
    </div>

   
  </div>
</div>


      <button
        onClick={onStart}
        className="w-full rounded-xl bg-[#047077] px-4 py-3.5 text-lg font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#035D62] active:scale-[0.99] sm:text-xl"
      >
        <span className="inline-flex items-center justify-center gap-2">
          Start Quiz
          <TbArrowRight className="size-6" aria-hidden="true" />
        </span>
      </button>

      {session?.user?.role === "ADMIN" && (
        <div className="mx-auto mt-5 w-full sm:w-[90%]">
          <Link href="/admin/small-quiz">
            <div className="rounded-full bg-[#007076] p-2.5 px-6 text-center font-medium text-white transition-colors duration-200 hover:bg-[#005C61]">
              Add Quiz
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
