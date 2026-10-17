"use client";
import React, { useState } from "react";
import Image from "next/image";

import { TbLanguageHiragana } from "react-icons/tb";

import Link from "next/link";

import { MdOutlineLightbulb } from "react-icons/md";

import ThemeToggle from "@/utils/theme/ThemeToggle";
import { IoClose, IoHome, IoMoon } from "react-icons/io5";
import { RiMenu2Fill, RiMore2Fill } from "react-icons/ri";
import { signIn, signOut, useSession } from "next-auth/react";
import { LuClipboardList, LuCrown, LuNewspaper } from "react-icons/lu";
import Select from "react-select";

import { useRouter } from "next/navigation";

import EnglishMobMenu from "./EnglishMobMenu";
import SmallNav from "@/Components/layout/Nav/SmallNav";
import EnglishNoti from "./Notification/EnglishNoti";
import { GoHome } from "react-icons/go";

function Nav() {
  const router = useRouter();
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(true);

  const { status } = useSession();

  const handleClick = (menu: string) => {
    setActiveTag((prev) => (prev === menu ? null : menu));
  };

  const options = [
    { value: "en", label: "English", path: "/" },
    { value: "hi", label: "Hindi", path: "/hi" },
  ];

  const handleChange = (selectedOption: any) => {
    router.push(selectedOption.path);
  };

  return (
    <>
      <nav className="bg-white  w-full sticky z-50   top-0 dark:bg-[#141212]  ">
        <div className=" px-4 py-2">
          <div className="  flex flex-row justify-between items-center mx-auto  py-1  md:w-[95%] ">
            {/* small screen toggle menu button */}

            {/* logo and hamburger icon */}
            <div className="m-2  flex flex-row gap-4 ">
              <Link href="/">
                <Image
                  src="/layout/logo1.png"
                  alt="Logo"
                  width={200}
                  height={60}
                  className="h-auto w-20 max-md:w-40 lg:w-52"
                />
              </Link>

              <div className="w-30 max-md:hidden my-auto">
                <Select
                  options={options}
                  defaultValue={options[0]}
                  onChange={handleChange}
                  unstyled
                  classNames={{
                    control: () =>
                      "flex items-center rounded-full border border-gray-300 bg-[#F4F4FC] dark:border-gray-700 dark:bg-[#1F1F1F] px-3 py-1",

                    valueContainer: () =>
                      "text-[#4E4E4E] dark:text-gray-200 font-semibold",

                    menu: () =>
                      "mt-1 rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#1F1F1F] shadow-lg",

                    option: ({ isFocused, isSelected }) =>
                      `px-3 py-2 text-sm cursor-pointer text-black dark:text-white ${
                        isSelected
                          ? "bg-gray-200 dark:bg-gray-700"
                          : isFocused
                            ? "bg-gray-100 dark:bg-gray-800"
                            : ""
                      }`,

                    indicatorSeparator: () => "hidden",

                    dropdownIndicator: () => "text-black dark:text-white",
                  }}
                />
              </div>
            </div>

            {/* button and login */}

            <div className=" max-md:flex-row flex my-auto">
              <div className="flex flex-row justify-around items-center space-x-2 mx-2">
                {/* bell button */}
                <EnglishNoti />
                <ThemeToggle />
                {/* pro and basic */}
                <div className="  rounded-full px-4 flex flex-row gap-4 bg-[#FFE5F4] py-1.5 max-lg:hidden">
                  <button className="flex text-xl  rounded-full px-4 bg-linear-to-r from-[#9F38D6] to-[#D63895] space-x-2 py-1">
                    {" "}
                    <LuCrown className="my-auto text-white  size-5" />{" "}
                    <p className="my-auto text-white "> Pro Pass</p>
                  </button>

                  <button className="flex text-xl  rounded-full px-4   gap-2">
                    {" "}
                    <p className="my-auto "> Basic</p>
                  </button>
                </div>

                {/* <FaBell className="size-5 " /> */}

                {status === "authenticated" ? (
                  <div>
                    <button
                      className="px-6 py-0.5 pb-1  border-my-green rounded-lg bg-my-green text-white max-lg:text-md max-sm:px-2  max-md:hidden "
                      onClick={() => {
                        signOut();
                      }}
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-row gap-2  py-2">
                    <Link href={"/login"}>
                      <button
                        onClick={() => {
                          signIn();
                        }}
                        className=" px-6 py-0.5 pb-1   max-sm:px-2 dark:border-white dark:text-white transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg rounded-full max-md:hidden "
                      >
                        Login
                      </button>
                    </Link>

                    <Link href={"/signup"}>
                      <button className="px-6 py-0.5 pb-1  border-[#007076] rounded-full bg-my-green text-white  max-lg:hidden transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg ">
                        Signup
                      </button>
                    </Link>
                  </div>
                )}
              </div>

              {/* right menu for small screens   */}
              <div className="flex flex-row md:hidden">
                <TbLanguageHiragana className="size-7 dark:text-white my-auto " />

                <div
                  className="my-auto m-1 md:hidden "
                  onClick={() => setIsOpen(!isOpen)}
                >
                  {isOpen ? (
                    <RiMore2Fill className="size-8 dark:text-white " />
                  ) : (
                    <IoClose className="size-8  dark:text-white " />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className=" border-t-1 border-b-1 border-[#DADADADD] max-md:hidden">
          <SmallNav />
        </div>
      </nav>

      {/* bottom nav for menu screens */}
      <div className="w-full bg-[image:var(--color-my-gradient)] fixed z-50 bottom-0 md:hidden rounded-t-2xl h-[68px]">
        <div className="flex items-end justify-around h-full max-w-md mx-auto">
          {/* Home */}
          <div className="flex-1 flex justify-center">
            <Link
              href="/current-affairs"
              className="flex flex-col items-center justify-end h-full pb-2"
            >
              <IoHome className="size-6 text-[#6C6C6C]" />
              <p className="text-my-text-color text-sm mt-1">Home</p>
            </Link>
          </div>

          {/* Quiz */}
          <div className="flex-1 flex justify-center">
            <Link
              href="/quiz"
              className="flex flex-col items-center justify-end h-full pb-2"
            >
              <MdOutlineLightbulb className="size-6 text-[#6C6C6C]" />
              <p className="text-my-text-color text-sm mt-1">Quiz</p>
            </Link>
          </div>

          {/* Center Home */}
          <div className="flex-1 flex justify-center">
            <Link
              href="/"
              className="flex flex-col items-center justify-end h-full pb-2"
            >
              {/* Only the circle moves up */}
              <div className="relative pb-2">
                <div className="  w-12 h-12 rounded-full bg-[#008B8B] flex items-center justify-center shadow-md">
                  <GoHome className="size-7 text-white" />
                </div>

                {/* Spacer keeps the label aligned */}
               
              </div>

              <p className="text-my-text-color text-sm mt-1">Home</p>
            </Link>
          </div>

          {/* Test */}
          <div className="flex-1 flex justify-center">
            <Link
              href="/test-series"
              className="flex flex-col items-center justify-end h-full pb-2"
            >
              <LuClipboardList className="size-6 text-[#6C6C6C]" />
              <p className="text-my-text-color text-sm mt-1">Test</p>
            </Link>
          </div>

          {/* News */}
          <div className="flex-1 flex justify-center">
            <Link
              href="/current-affairs"
              className="flex flex-col items-center justify-end h-full pb-2"
            >
              <LuNewspaper className="size-6 text-[#6C6C6C]" />
              <p className="text-my-text-color text-sm mt-1">News</p>
            </Link>
          </div>
        </div>
      </div>

      {/* side menu for small screen  */}
      {isOpen ? <> </> : <EnglishMobMenu setIsOpenMobile={setIsOpen} />}
    </>
  );
}

export default Nav;
