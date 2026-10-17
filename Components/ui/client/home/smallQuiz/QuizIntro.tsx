import { useSession } from "next-auth/react";
import Link from "next/link";
import { AiOutlineThunderbolt } from "react-icons/ai";

type Props = {
  total: number;
  onStart: () => void;
};

export default function QuizIntro({ total, onStart }: Props) {
  const duration = 10; // minutes (dummy)

  const { data: session, status } = useSession();
  return (
    <>
      {/*  card  banner */}

     <div className="w-[80%] max-md:w-full bg-white dark:bg-[#141212] dark:text-white my-4 flex flex-col justify-center rounded-2xl p-10 max-md:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.1)] border border-[#EAEAEA] dark:border-[#2A2A2A]">
  {/* Header */}
  <div className="flex flex-row justify-between items-start gap-4 my-4">
    <div className="flex flex-row gap-4 items-center">
      {/* Icon */}
      <div className="bg-[#047077] rounded-2xl flex items-center justify-center w-16 h-16 shrink-0 shadow-sm">
        <AiOutlineThunderbolt className="size-9 text-white" />
      </div>

      {/* Title */}
      <div className="flex flex-col text-start">
        <p className="font-bold text-2xl max-sm:text-xl leading-tight">
          Quick Quiz
        </p>

        <p className="text-[#6F6F6F] dark:text-gray-300 max-sm:text-sm mt-1">
          Knowledge Check
        </p>
      </div>
    </div>

    {/* Live */}
    <div className="bg-[#F4F4FC] px-3 py-1 rounded-full flex items-center dark:bg-[#353535] gap-2 h-8 shrink-0 border border-[#E8E8F0] dark:border-[#444]">
      <span className="w-2.5 h-2.5 rounded-full bg-[#11C352] inline-block"></span>
      <span className="text-sm font-medium">Live</span>
    </div>
  </div>

  {/* Questions */}
  <div className="flex items-center gap-3 my-5">
    <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#EEF5FF] text-[#24B3CB] font-semibold shrink-0">
      {total}
    </div>

    <p className="font-medium">Questions</p>
  </div>

  {/* Buttons */}
  <div className="w-full">
    <button
      onClick={onStart}
      className="bg-[#047077] hover:bg-[#035D62] active:scale-[0.99] text-white rounded-xl py-3 px-4 w-full font-semibold transition-all duration-200 shadow-sm"
    >
      Start Quiz
    </button>

    {/* Admin Button */}
    {session?.user?.role === "ADMIN" && (
      <div className="w-[90%] max-sm:w-full mx-auto mt-6">
        <Link href="/admin/small-quiz">
          <div className="p-2.5 px-6 bg-[#007076] hover:bg-[#005C61] rounded-full text-center text-white font-medium transition-colors duration-200">
            Add Quiz
          </div>
        </Link>
      </div>
    )}
  </div>
</div>
      {/* <h2 className="text-2xl font-bold">Quiz</h2>

      <p className="mt-4 text-lg">
        Total Questions: <span className="font-semibold">{total}</span>
      </p>

      <p className="mt-2 text-lg">
        Duration: <span className="font-semibold">{duration} minutes</span>
      </p>

      <button
     
        className="mt-6 px-6 py-2 bg-blue-500 text-white rounded"
      >
        Start Quiz
      </button> */}
    </>
  );
}
