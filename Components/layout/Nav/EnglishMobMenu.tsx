"use client";
import React, { useState } from "react";
import Image from "next/image";

import { TbLanguageHiragana } from "react-icons/tb";

import { IoIosArrowDown } from "react-icons/io";
import Link from "next/link";

import {
  MdKeyboardArrowDown,
  MdKeyboardArrowRight,
  MdKeyboardArrowUp,
  MdOutlineLightbulb,
} from "react-icons/md";

import ThemeToggle from "@/utils/theme/ThemeToggle";
import { IoClose } from "react-icons/io5";
import { RiMenu2Fill, RiMore2Fill } from "react-icons/ri";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  LuBookMinus,
  LuBookOpen,
  LuClipboardList,
  LuNewspaper,
} from "react-icons/lu";
import {
  FaBlog,
  FaNewspaper,
  FaQuestionCircle,
  FaRegArrowAltCircleUp,
  FaRegCalendarAlt,
  FaRegClipboard,
  FaRegKeyboard,
  FaRegNewspaper,
  FaStar,
} from "react-icons/fa";
import { FiBookOpen } from "react-icons/fi";
import { VscGraph } from "react-icons/vsc";
import EnglishMobileLogin from "./EnglishMobileLogin";
import MobileThemeToggle from "./MobileThemeToggle";
import EnglishHindi from "./EnglishHindi";

function SubjectIcon({ kind }: { kind: string }) {
  const iconClass = "size-4";

  if (kind === "quant" || kind === "math") {
    return <LuBookOpen className={`${iconClass} text-blue-600`} />;
  }
  if (kind === "reasoning") {
    return <VscGraph className={`${iconClass} text-violet-600`} />;
  }
  if (kind === "english") {
    return <TbLanguageHiragana className={`${iconClass} text-pink-600`} />;
  }
  if (kind === "awareness") {
    return <FaRegNewspaper className={`${iconClass} text-teal-600`} />;
  }
  if (kind === "computer") {
    return <LuClipboardList className={`${iconClass} text-orange-600`} />;
  }
  if (kind === "typing") {
    return <FaRegArrowAltCircleUp className={`${iconClass} text-purple-600`} />;
  }
  return <FaQuestionCircle className={`${iconClass} text-amber-500`} />;
}

function EnglishMobMenu({
  setIsOpenMobile,
}: {
  setIsOpenMobile: (isOpen: boolean) => void;
}) {
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const [subMenu, setSubMenu] = useState<string | null>(null);

  const handleSubClick = (menu: string) => {
    setSubMenu((prev) => (prev === menu ? null : menu));
  };
  const handleClick = (menu: string) => {
    setActiveTag((prev) => (prev === menu ? null : menu));
  };

  return (
    <>
      <div className="fixed top-[65px] left-0 z-50 flex h-[calc(100vh-65px)] w-full flex-col items-center gap-1 overflow-y-auto bg-white px-3 pb-8 pt-3 dark:bg-[#141212]">
        <div className="mb-2 flex w-[90%] items-center justify-between pb-1 pt-1">
          <MobileThemeToggle />

          <EnglishMobileLogin onClose={() => setIsOpenMobile(true)} />
        </div>

        {/* cureent affais */}
        <div className="w-[90%] rounded-[20px] bg-white px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <div
            className={`flex min-h-[62px] flex-row items-center justify-between rounded-[18px] border-l-4 px-4 py-2 shadow-sm transition-colors ${
              activeTag === "mini-current-affairs"
                ? "border-l-[#1197a3] bg-white dark:bg-[#1F1F1F]"
                : "border-l-transparent bg-white dark:bg-[#1F1F1F]"
            }`}
            onClick={() => handleClick("mini-current-affairs")}
          >
            <div className="flex flex-row items-center gap-4">
              <span className="flex size-9 items-center justify-center rounded-xl bg-[#d9f4f4]">
                <LuNewspaper className="size-5 text-[#078b91]" />
              </span>
              <p className="text-base font-bold hover:text-[#007076]">
                Current Affairs
              </p>
            </div>

            {activeTag === "mini-current-affairs" ? (
              <MdKeyboardArrowUp className="size-6 text-[#07144d] dark:text-gray-300" />
            ) : (
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            )}
          </div>

          {activeTag === "mini-current-affairs" && (
            <div className="flex animate-[mobile-submenu-enter_700ms_ease-out_both] flex-col space-y-0 bg-white px-3 pb-2 pt-2 dark:bg-[#1F1F1F]">
              <Link
                href={"/current-affairs"}
                className="mb-2 flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-100 bg-white px-2 shadow-md dark:border-slate-700 dark:bg-[#1F1F1F]"
              >
                <button
                  onClick={(e) => {
                    setIsOpenMobile(true);
                  }}
                  className="flex items-center gap-4 hover:text-[#007076]"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#e1f0ff]">
                    <FaRegNewspaper className="size-5 text-blue-500" />
                  </span>
                  <p className="text-sm text-slate-900 dark:text-white">
                    Daily Current Affairs
                  </p>
                </button>
                <MdKeyboardArrowRight className="size-5 text-slate-500" />
              </Link>

              <Link
                href={"/one-liner"}
                className="mb-2 flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-100 bg-white px-2 shadow-md dark:border-slate-700 dark:bg-[#1F1F1F]"
              >
                <button
                  onClick={(e) => {
                    setIsOpenMobile(true);
                  }}
                  className="flex items-center gap-4 hover:text-[#007076]"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#fff1c9]">
                    <FaStar className="size-5 text-amber-500" />
                  </span>
                  <p className="text-sm text-slate-900 dark:text-white">
                    One Liner Current Affairs
                  </p>
                </button>
                <MdKeyboardArrowRight className="size-5 text-slate-500" />
              </Link>

              <Link
                href={"/current-affairs-quiz"}
                className="mb-2 flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-100 bg-white px-2 shadow-md dark:border-slate-700 dark:bg-[#1F1F1F]"
              >
                <button
                  onClick={(e) => {
                    setIsOpenMobile(true);
                  }}
                  className="flex items-center gap-4 hover:text-[#007076]"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#ffe4ed]">
                    <FaQuestionCircle className="size-5 text-pink-600" />
                  </span>
                  <p className="text-sm text-slate-900 dark:text-white">
                    Current Affairs Quiz
                  </p>
                </button>
                <MdKeyboardArrowRight className="size-5 text-slate-500" />
              </Link>

              <Link
                href={"/editorial"}
                className="mb-2 flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-100 bg-white px-2 shadow-md dark:border-slate-700 dark:bg-[#1F1F1F]"
              >
                <button
                  onClick={() => setIsOpenMobile(true)}
                  className="flex items-center gap-4 hover:text-[#007076]"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-[#cef2e1]">
                    <FaNewspaper className="size-5 text-green-600" />
                  </span>
                  <p className="text-sm text-slate-900 dark:text-white">
                    Editorial
                  </p>
                </button>
                <MdKeyboardArrowRight className="size-5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>

        {/* MIni-Concepts */}
        <div className="w-[90%] space-y-2 rounded-[20px] bg-white px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <div
            className={`flex min-h-[62px] flex-row items-center justify-between rounded-[18px] border-l-4 px-4 py-2 shadow-sm transition-colors  ${
              activeTag === "mini-pre-concepts"
                ? "border-[#1197a3] bg-white dark:bg-[#1F1F1F]"
                : "border-transparent bg-white dark:bg-[#1F1F1F]"
            }`}
            onClick={() => handleClick("mini-pre-concepts")}
          >
            <div className="flex flex-row items-center gap-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#e1f0ff]">
                <LuBookOpen className="size-6 text-blue-600" />
              </span>

              <p className="text-base font-bold">Concepts</p>
            </div>

            {activeTag === "mini-pre-concepts" ? (
              <MdKeyboardArrowUp className="size-6 text-[#07144d] dark:text-gray-300" />
            ) : (
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            )}
          </div>

          {activeTag === "mini-pre-concepts" && (
            <div className="animate-[mobile-submenu-enter_700ms_ease-out_both] bg-white dark:bg-[#1F1F1F]">
              <div className="mx-auto flex w-[94%] flex-col items-center">
                <div className="w-full text-sm  ">
                  <div
                    className="mb-2 flex min-h-[48px] w-full flex-row items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                    onClick={() => {
                      handleSubClick("pre");
                    }}
                  >
                    <div className="flex flex-row items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#e1f0ff]">
                        <SubjectIcon kind="quant" />
                      </span>
                      <p className="font-semibold hover:text-[#007076]">
                        Tier 1
                      </p>
                    </div>

                    {subMenu === "pre" ? (
                      <MdKeyboardArrowUp className="size-5 text-slate-500" />
                    ) : (
                      <MdKeyboardArrowRight className="size-5 text-slate-500" />
                    )}
                  </div>

                  {/* pre */}
                  {subMenu === "pre" && (
                    <div className="mx-auto w-[94%] animate-[mobile-submenu-enter_700ms_ease-out_both]">
                      <div className="flex flex-col space-y-1">
                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "pre",
                              subject: "quantitative-apptitude",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          {" "}
                          <SubjectIcon kind="quant" />
                          <p className="">Quantitative Apptitude </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "pre",
                              subject: "reasoning-general",
                            },
                          }}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="reasoning" />
                          <p className="">
                            Reasoning &amp; General Intelligence
                          </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "pre",
                              subject: "english-comprehension",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="english" />
                          <p className="">English Comprehension </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "pre",
                              subject: "general-awareness",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="awareness" />
                          <p className="">General Awareness </p>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* for mains */}

                  <div
                    className="mb-2 flex min-h-[48px] w-full flex-row items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                    onClick={() => {
                      handleSubClick("mini-concepts-main");
                    }}
                  >
                    <div className="flex flex-row items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#eee8ff]">
                        <SubjectIcon kind="math" />
                      </span>
                      <p className="font-semibold hover:text-[#007076]">
                        Tier 2
                      </p>
                    </div>

                    {subMenu === "mini-concepts-main" ? (
                      <MdKeyboardArrowUp className="size-5 text-slate-500" />
                    ) : (
                      <MdKeyboardArrowRight className="size-5 text-slate-500" />
                    )}
                  </div>

                  {subMenu === "mini-concepts-main" && (
                    <div className="mx-auto w-[94%] animate-[mobile-submenu-enter_700ms_ease-out_both]">
                      <div className="flex flex-col space-y-1">
                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "mains",
                              subject: "mathematical-abilities",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="math" />
                          <p className="">Mathematical Abilities </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "mains",
                              subject: "reasoning-general",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="reasoning" />
                          <p className="">
                            Reasoning &amp; General Intelligence
                          </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "mains",
                              subject: "english-comprehension",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="english" />
                          <p className="">English Comprehension </p>
                        </Link>
                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "mains",
                              subject: "general-awareness",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="awareness" />
                          <p className="">General Awareness </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/concept",
                            query: {
                              category: "mains",
                              subject: "computer-knowledge",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="computer" />
                          <p className="">Computer Knowledge </p>
                        </Link>

                        <Link
                          href={"/typing-test/intro"}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="typing" />
                          <p>Data Entry Speed Test</p>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mini- quiz */}
        <div className="w-[90%] space-y-2 rounded-[20px] bg-white px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <div
            className={`flex min-h-[62px] flex-row items-center justify-between rounded-[18px] border-l-4 px-4 py-2 shadow-sm transition-colors ${
              activeTag === "mini-quiz"
                ? "border-[#1197a3] bg-white dark:bg-[#1F1F1F]"
                : "border-transparent bg-white dark:bg-[#1F1F1F]"
            }`}
            onClick={() => handleClick("mini-quiz")}
          >
            <div className="flex flex-row items-center gap-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#fff5dc]">
                <MdOutlineLightbulb className="size-6 text-amber-500" />
              </span>
              <p className="text-base font-bold">Quiz</p>
            </div>
            {activeTag === "mini-quiz" ? (
              <MdKeyboardArrowUp className="size-6 text-[#07144d] dark:text-gray-300" />
            ) : (
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            )}
          </div>

          {/* pre  */}
          {activeTag === "mini-quiz" && (
            <div className="animate-[mobile-submenu-enter_700ms_ease-out_both] bg-white dark:bg-[#1F1F1F]">
              <div className="mx-auto flex w-[94%] flex-col items-center">
                <div className="w-full text-sm  ">
                  <div
                    className="mb-2 flex min-h-[48px] w-full flex-row items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                    onClick={() => {
                      handleSubClick("pre-quiz");
                    }}
                  >
                    <div className="flex flex-row items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#e1f0ff]">
                        <SubjectIcon kind="quant" />
                      </span>
                      <p className="font-semibold hover:text-[#007076]">
                        Tier 1
                      </p>
                    </div>
                    {subMenu === "pre-quiz" ? (
                      <MdKeyboardArrowUp className="size-5 text-slate-500" />
                    ) : (
                      <MdKeyboardArrowRight className="size-5 text-slate-500" />
                    )}
                  </div>

                  {subMenu === "pre-quiz" && (
                    <div className="mx-auto w-[94%] animate-[mobile-submenu-enter_700ms_ease-out_both]">
                      <div className="flex flex-col space-y-1">
                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "pre",
                              subject: "quantitative-apptitude",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="quant" />
                          <p className="">Quantitative Apptitude </p>
                        </Link>
                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "pre",
                              subject: "reasoning-general",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="reasoning" />
                          <p className="">
                            Reasoning &amp; General Intelligence
                          </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "pre",
                              subject: "english-comprehension",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="english" />
                          <p className="">English Comprehension </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "pre",
                              subject: "general-awareness",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="awareness" />
                          <p className="">General Awareness </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: { category: "pre", subject: "pyq" },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="pyq" />
                          <p className="">PYQs </p>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* for mains */}
                  <div
                    className="mb-2 flex min-h-[48px] w-full flex-row items-center justify-between rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                    onClick={() => {
                      handleSubClick("main-quiz");
                    }}
                  >
                    <div className="flex flex-row items-center gap-3">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-[#eee8ff]">
                        <SubjectIcon kind="math" />
                      </span>
                      <p className="font-semibold hover:text-[#007076]">
                        Tier 2
                      </p>
                    </div>
                    {subMenu === "main-quiz" ? (
                      <MdKeyboardArrowUp className="size-5 text-slate-500" />
                    ) : (
                      <MdKeyboardArrowRight className="size-5 text-slate-500" />
                    )}
                  </div>
                  {subMenu === "main-quiz" && (
                    <div className="mx-auto w-[94%] animate-[mobile-submenu-enter_700ms_ease-out_both]">
                      <div className="flex flex-col space-y-1">
                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "mains",
                              subject: "mathematical-abilities",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="math" />
                          <p className="">Mathematical Abilities </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "mains",
                              subject: "reasoning-general",
                            },
                          }}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="reasoning" />
                          <p className="">
                            Reasoning &amp; General Intelligence
                          </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "mains",
                              subject: "english-comprehension",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="english" />
                          <p className="">English Comprehension </p>
                        </Link>
                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "mains",
                              subject: "general-awareness",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          {" "}
                          <SubjectIcon kind="awareness" />
                          <p className="">General Awareness </p>
                        </Link>

                        <Link
                          href={{
                            pathname: "/quiz",
                            query: {
                              category: "mains",
                              subject: "computer-knowledge",
                            },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          {" "}
                          <SubjectIcon kind="computer" />
                          <p className="">Computer Knowledge </p>
                        </Link>

                        <Link
                          href={"/typing-test/intro"}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="typing" />
                          <p className="">Data Entry Speed Test </p>
                        </Link>
                        <Link
                          href={{
                            pathname: "/quiz",
                            query: { category: "main", subject: "pyq" },
                          }}
                          onClick={() => setIsOpenMobile(true)}
                          className="mb-2 flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-white py-3 pl-4 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
                        >
                          <SubjectIcon kind="pyq" />
                          <p className="">PYQs </p>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* mini typing test */}
        <div className="w-[90%] rounded-[20px] px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <Link href={"/typing-test/intro"}>
            {" "}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="flex min-h-[62px] w-full flex-row items-center justify-between rounded-[18px] border border-slate-100 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
            >
              <div className="flex flex-row items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#FEE2E2]">
                  <FaRegKeyboard className="size-6 text-[#DC2626]" />
                </span>
                <p className="text-base font-bold hover:text-[#007076]">
                  Typing Test
                </p>
              </div>
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            </button>
          </Link>
        </div>

        {/* mini Syllabus */}
        <div className="w-[90%] rounded-[20px] px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <Link href={"/syllabus-page/client?slug=syllabus-for-ssc-cgl"}>
            {" "}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="flex min-h-[62px] w-full flex-row items-center justify-between rounded-[18px] border border-slate-100 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
            >
              <div className="flex flex-row items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#eee8ff]">
                  <LuBookMinus className="size-6 text-violet-600" />
                </span>
                <p className="text-base font-bold hover:text-[#007076]">
                  Syllabus
                </p>
              </div>
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            </button>
          </Link>
        </div>

        {/* Test Series */}
        <div className="w-[90%] rounded-[20px] px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <Link href={"/test-series"}>
            {" "}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="flex min-h-[62px] w-full flex-row items-center justify-between rounded-[18px] border border-slate-100 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
            >
              <div className="flex flex-row items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#ffe9f0]">
                  <FaRegClipboard className="size-6 text-pink-600" />
                </span>
                <p className="text-base font-bold hover:text-[#007076]">
                  Test Series
                </p>
              </div>
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            </button>
          </Link>
        </div>
        {/* Upcoming Exams */}
        <div className="w-[90%] rounded-[20px] px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <Link href={"/upcoming-exam"}>
            {" "}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="flex min-h-[62px] w-full flex-row items-center justify-between rounded-[18px] border border-slate-100 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
            >
              <div className="flex flex-row items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e5f7e9]">
                  <FaRegCalendarAlt className="size-6 text-green-700" />
                </span>
                <p className="text-base font-bold hover:text-[#007076]">
                  Upcoming Exams
                </p>
              </div>
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            </button>
          </Link>
        </div>
        {/* Blogs */}
        <div className="w-[90%] rounded-[20px] px-0 text-slate-950 dark:bg-[#1F1F1F] dark:text-white">
          <Link href={"/blog"}>
            {" "}
            <button
              onClick={() => setIsOpenMobile(true)}
              className="flex min-h-[62px] w-full flex-row items-center justify-between rounded-[18px] border border-slate-100 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-[#1F1F1F]"
            >
              <div className="flex flex-row items-center gap-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#ffede2]">
                  <FaBlog className="size-6 text-orange-600" />
                </span>
                <p className="text-base font-bold hover:text-[#007076]">
                  Blogs
                </p>
              </div>
              <MdKeyboardArrowRight className="size-6 text-slate-500" />
            </button>
          </Link>
        </div>
      </div>
    </>
  );
}

export default EnglishMobMenu;
