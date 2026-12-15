"use client";
import React, { useState } from "react";
import Image from "next/image";

import { TbLanguageHiragana } from "react-icons/tb";

import { IoIosArrowDown } from "react-icons/io";
import Link from "next/link";

import { MdKeyboardArrowRight, MdOutlineLightbulb } from "react-icons/md";

import ThemeToggle from "@/utils/theme/ThemeToggle";
import { IoBookOutline, IoClose } from "react-icons/io5";
import { RiMenu2Fill, RiMore2Fill } from "react-icons/ri";
import { signIn, signOut, useSession } from "next-auth/react";
import { LuClipboardList, LuNewspaper } from "react-icons/lu";
import { FaRegNewspaper } from "react-icons/fa";

function SmallNav() {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(true);

  const { status } = useSession();

  const handleClick = (menu: string) => {
    setActiveTag((prev) => (prev === menu ? null : menu));
  };
  return (
    <>
      <div className="relative">
        <div className="flex flex-row gap-2 items-center justify-between  w-[70%]  mx-auto my-4 text-[#6F6F6F] max-sm:hidden">
          <div
            onClick={() => handleClick("current-affairs")}
            className={` dark:text-white rounded-xl flex flex-row gap-2 px-2 py-1 cursor-pointer 
      ${activeTag === "current-affairs" ? "border-green-500 border-2" : ""}
    `}
          >
            <LuNewspaper
              className={`my-auto size-5 ${
                activeTag === "current-affairs" ? "text-my-green" : ""
              }`}
            />

            <div
              className={`flex flex-row items-center justify-center gap-1 
        ${activeTag === "current-affairs" ? "text-my-green" : ""}
      `}
            >
              <p>Current Affairs</p>
              <IoIosArrowDown
                className={`${activeTag === "current-affairs" ? "rotate-180" : "rotate-0"}`}
              />
            </div>
          </div>

          <div
            onClick={() => handleClick("concepts")}
            className={` dark:text-white rounded-xl flex flex-row gap-2 px-2 py-1 cursor-pointer 
      ${activeTag === "concepts" ? "border-green-500 border-2" : ""}
    `}
          >
            <IoBookOutline
              className={`my-auto size-5 ${
                activeTag === "concepts" ? "text-my-green" : ""
              }`}
            />

            <div
              className={`flex flex-row items-center justify-center gap-1
        ${activeTag === "concepts" ? "text-my-green" : ""}
      `}
            >
              <p>Concepts</p>
              <IoIosArrowDown
                className={`${activeTag === "concepts" ? "rotate-180" : "rotate-0"}`}
              />
            </div>
          </div>

          <div
            onClick={() => handleClick("quiz")}
            className={` dark:text-white   rounded-xl flex flex-row gap-2 px-2 py-1 cursor-pointer 
      ${activeTag === "quiz" ? "border-green-500 border-2" : ""}
    `}
          >
            <LuNewspaper
              className={`my-auto size-5 ${
                activeTag === "quiz" ? "text-my-green" : ""
              }`}
            />

            <div
              className={`flex flex-row items-center justify-center gap-1
        ${activeTag === "quiz" ? "text-my-green" : ""}
      `}
            >
              <p>Quiz</p>
              <IoIosArrowDown
                className={`${activeTag === "quiz" ? "rotate-180" : "rotate-0"}`}
              />
            </div>
          </div>

          <Link href="/syllabus-page/client?slug=syllabus-for-ssc-cgl">
            <div className="flex flex-row items-center justify-center   rounded-xl px-2 py-1  ">
              <p className="dark:text-white">Syllabus</p>
            </div>
          </Link>

          <Link href="/test-series">
            <div className="flex flex-row items-center justify-center  rounded-xl px-2 py-1  ">
              <p className="dark:text-white">Test Series</p>
            </div>
          </Link>
          <Link href="/upcoming-exam">
            <div className="flex flex-row items-center justify-center  rounded-xl px-2 py-1 ">
              <p className="dark:text-white">Upcoming Exam</p>
            </div>
          </Link>
          <Link href="/blog">
            <div className="flex flex-row items-center justify-center  rounded-xl px-2 py-1">
              <p className="dark:text-white">Blogs</p>
            </div>
          </Link>
        </div>

        {/* DropDown for current affairs */}
        {activeTag === "current-affairs" && (
          <div className="absolute left-0 top-full z-50 w-full bg-white py-4 shadow-lg dark:bg-[#1F1F1F]">
            <div className="w-[90%]  mx-auto">
              <div className=" w-[60%]  flex justify-between">
                <div className="w-full ml-24  p-2  hover:bg-[#E6F1F1] dark:hover:bg-black rounded-xl ">
                  <Link
                    href={"/current-affairs"}
                    onClick={() => setActiveTag(null)}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <p className=" text-sm text-my-text-color ">
                        {" "}
                        Detailed Current Affairs{" "}
                      </p>{" "}
                      <MdKeyboardArrowRight className="text-my-text-color" />
                    </div>

                    <p className="text-my-text-color text-sm py-2">
                      Get Full Details here
                    </p>
                  </Link>
                </div>

                <div className="w-full ml-24  p-2  hover:bg-[#E6F1F1] dark:hover:bg-black rounded-xl ">
                  <Link
                    href={"/current-affairs-quiz"}
                    onClick={() => setActiveTag(null)}
                  >
                    <div className="flex flex-row items-center gap-2">
                      <p className=" text-sm text-my-text-color ">
                        {" "}
                        Current Affairs Quiz
                      </p>{" "}
                      <MdKeyboardArrowRight className="text-my-text-color" />
                    </div>

                    <p className="text-my-text-color text-sm py-2">
                      Test Your Knowledge
                    </p>
                  </Link>
                </div>
              </div>

              <div className="w-full ml-24 mt-2 p-2   hover:bg-[#E6F1F1] dark:hover:bg-black rounded-xl ">
                <Link href={"/one-liner"} onClick={() => setActiveTag(null)}>
                  <div className="flex flex-row items-center gap-2">
                    <p className=" text-sm text-my-text-color ">
                      {" "}
                      One Liner Current Affairs{" "}
                    </p>{" "}
                    <MdKeyboardArrowRight className="text-my-text-color" />
                  </div>

                  <p className="text-my-text-color text-sm py-2">
                    Get Full Details here
                  </p>
                </Link>
              </div>

              <div className="w-[20%] ml-24 mt-2 p-2   hover:bg-[#E6F1F1] dark:hover:bg-black rounded-xl ">
                <Link href={"/editorial"} onClick={() => setActiveTag(null)}>
                  <div className="flex flex-row items-center gap-2">
                    <p className=" text-sm text-my-text-color "> Editorial </p>{" "}
                    <MdKeyboardArrowRight className="text-my-text-color" />
                  </div>

                  <p className="text-my-text-color text-sm py-2">
                    Get Full Details here
                  </p>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* DropDown for concepts */}
        {activeTag === "concepts" && (
          <div className="absolute left-0 top-full z-50 w-full bg-white py-4 shadow-lg dark:bg-[#1F1F1F]">
            <div className=" w-[85%] mx-auto">
              <div className=" w-full flex flex-row justify-between">
                {/* heading */}
                <div className="w-[25%] flex flex-row  justify-center  border-fuchsia-700 mt-10 p-3 ">
                  <p className="text-my-text-color text-sm ">
                    Concepts For Prelims (Tier 1)
                  </p>
                  <MdKeyboardArrowRight className=" mt-0.5" />
                </div>

                {/* body */}

                <div className="w-[60%]  border-red-600 flex flex-row justify-start text-sm text-my-text-color flex-wrap mt-10 gap-x-8 ">
                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "pre",
                  
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    {" "}
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black  rounded-lg">
                      Quantitative Apptitude{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: { category: "pre" },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] rounded-lg dark:hover:bg-black">
                      {" "}
                      Reasoning & General Intelligence
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "pre",
                      
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] rounded-lg dark:hover:bg-black ">
                      English Comprehension{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: { category: "pre" },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] rounded-lg dark:hover:bg-black ">
                      General Awareness{" "}
                    </p>
                  </Link>
                </div>
              </div>

              {/* tier-2 */}
              <div className=" w-full flex flex-row justify-between">
                {/* heading */}
                <div className="w-[25%] flex flex-row  justify-center  border-fuchsia-700 mt-10 p-3 ">
                  <p className="text-my-text-color text-sm ">
                    Concepts For mains (Tier 2)
                  </p>
                  <MdKeyboardArrowRight className=" mt-0.5" />
                </div>

                {/* body */}

                <div className="w-[60%]  border-red-600 flex flex-row justify-start text-sm text-my-text-color flex-wrap mt-10 gap-x-8 ">
                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "mains",
                     
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Mathematical Abilities{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "mains",
                 
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      {" "}
                      Reasoning & General Intelligence
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "mains",
                  
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      English Comprehension{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "mains",
                     
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      General Awareness{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/concept",
                      query: {
                        category: "mains",
                  
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Computer Knowledge{" "}
                    </p>
                  </Link>

                  <Link
                    href={"/typing-test/intro"}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Data Entry Speed Test{" "}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DropDown for quiz */}
        {activeTag === "quiz" && (
          <div className="absolute left-0 top-full z-50 w-full bg-white py-4 shadow-lg dark:bg-[#1F1F1F]">
            <div className=" w-[85%] mx-auto">
              <div className=" w-full flex flex-row justify-between">
                {/* heading */}
                <div className="w-[25%] flex flex-row  justify-center  border-fuchsia-700 mt-10 p-3 ">
                  <p className="text-my-text-color text-sm ">
                    Quiz For Prelims (Tier 1)
                  </p>
                  <MdKeyboardArrowRight className=" mt-0.5" />
                </div>

                {/* body */}

                <div className="w-[60%]  border-red-600 flex flex-row justify-start text-sm text-my-text-color flex-wrap mt-10 gap-x-8 ">
                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "pre",
               
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Quantitative Apptitude{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: { category: "pre"},
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      {" "}
                      Reasoning & General Intelligence
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "pre",
                     
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      English Comprehension{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: { category: "pre" },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      General Awareness{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: { category: "pre" },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      PYQs{" "}
                    </p>
                  </Link>
                </div>
              </div>

              {/* tier-2 */}
              <div className=" w-full flex flex-row justify-between">
                {/* heading */}
                <div className="w-[25%] flex flex-row  justify-center  border-fuchsia-700 mt-10 p-3 ">
                  <p className="text-my-text-color text-sm ">
                    Quiz For mains (Tier 2)
                  </p>
                  <MdKeyboardArrowRight className=" mt-0.5" />
                </div>

                {/* body */}

                <div className="w-[60%]  border-red-600 flex flex-row justify-start text-sm text-my-text-color flex-wrap mt-10 gap-x-8 ">
                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "mains",
                     
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Mathematical Abilities{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "mains",
                    
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      {" "}
                      Reasoning & General Intelligence
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "mains",
                      
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      English Comprehension{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "mains",
                   
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    {" "}
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      General Awareness{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: {
                        category: "mains",
                   
                      },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    {" "}
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Computer Knowledge{" "}
                    </p>
                  </Link>

                  <Link
                    href={"/typing-test/intro"}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      Data Entry Speed Test{" "}
                    </p>
                  </Link>

                  <Link
                    href={{
                      pathname: "/quiz",
                      query: { category: "mains" },
                    }}
                    onClick={() => setActiveTag(null)}
                  >
                    <p className="p-3 hover:bg-[#E6F1F1] dark:hover:bg-black rounded-lg">
                      PYQs{" "}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default SmallNav;
