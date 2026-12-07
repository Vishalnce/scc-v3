import { NEXT_AUTH } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { GoClock } from "react-icons/go";
import { RiArrowRightWideLine } from "react-icons/ri";

export default async function AnnounceUpcoming() {
  async function fetchNotice() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/en/notice/client`);
      if (!res.ok) return { post: [] };
      const data = await res.json();
      return data;
    } catch (error) {
      console.log(`error in one liner: ${error}`);
      return { post: [] };
    }
  }

  async function fetchAnnounce() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/en/announcement/client`);
      if (!res.ok) return { post: [] };
      const data = await res.json();
      return data;
    } catch (error) {
      console.log(`error in one liner: ${error}`);
      return { post: [] };
    }
  }

  const announcementData = await fetchAnnounce();
  const post = Array.isArray(announcementData?.post) ? announcementData.post : [];

  const data = await fetchNotice();

  const noticePost = Array.isArray(data?.post) ? data.post : [];

  const session = await getServerSession(NEXT_AUTH);

  return (
    <>
      <div className="bg-white dark:bg-[#303333]">
        <div className="max-w-[1400px]  w-[90%] mx-auto  md:py-6 max-md:py-4">
          <div className="flex flex-row justify-between items-center max-md:flex-col max-md:gap-8">
            {/* announcment card */}
            <div className=" w-[46%] max-md:w-[100%] border-1 border-[#DADADA] rounded-xl pb-6 md:px-6 px-2">
              {/* heading */}
              <div className="   rounded-t-xl flex flex-row  gap-4  py-2  w-full">
                <p className=" text-2xl dark:text-white font-semibold"> Announcement</p>
                  {session?.user?.role === "ADMIN" ? (
                  <div className="w-[90%]  max-md:hidden">
                    <Link href="/admin/announcement ">
                      <button className="p-2 px-6 bg-[#007076] rounded-full text-center text-white">
                        Edit Announcements
                      </button>
                    </Link>
                  </div>
                ) : (
                  ""
                )}
              </div>

              {/* body  */}

              <div className="  space-y-3 max-h-[280px] overflow-y-auto  md:px-6 rounded-b-lg dark:bg-[#313131]  ">
              
                {post.map((item: any, index: number) => (
                  <div
                    key={item.id}
                    className="flex flex-row justify-between gap-3 w-full my-4 px-2 md:px-4 py-2 rounded-2xl shadow dark:bg-[#141212]  dark:text-white"
                  >
                    <p className=" my-auto flex items-center justify-center  font-bold dark:border-white text-xl md:text-3xl text-white bg-[#047077] md:p-3 p-2 rounded-full">
                      {(index + 1).toString().padStart(2, "0")}
                    </p>

                    <p className=" font-semibold my-auto w-[60%]">
                      {item.title}
                    </p>

                    <Link href={item.link} className="my-auto" target="_blank">
                      <div
                        className={`bg-[#047077] rounded-full md:p-4 p-2 flex items-center justify-center `}
                      >
                        <RiArrowRightWideLine
                          className={`${item.textbg} md:size-6 size-5 my-auto text-white`}
                        />
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* upcoming exam as notice */}
            <div className=" w-[46%] max-md:w-[100%] border-1 border-[#DADADA] rounded-xl pb-6 md:px-6 px-2 dark:bg-[#313131] ">
              {/* heading */}
              <div className="   rounded-t-xl flex flex-row  gap-4  py-2  w-full">
                <p className=" text-2xl font-semibold dark:text-white">Upcoming Exam</p>
                  {session?.user?.role === "ADMIN" ? (
                  <div className="w-[90%]  max-md:hidden">
                    <Link href="/admin/notice ">
                      <button className="p-2 px-6 bg-[#007076] rounded-full text-center text-white">
                        Edit Upcoming Exam
                      </button>
                    </Link>
                  </div>
                ) : (
                  ""
                )}
              </div>

              {/* body  */}

              <div className="  space-y-3 max-h-[280px] overflow-y-auto  md:px-6 rounded-b-lg dark:bg-[#313131]  ">
              
                {noticePost.map((item: any, index: number) => (
                  <div
                    key={item.id}
                    className="flex flex-row justify-between gap-3 w-full my-4 px-2 md:px-4 py-2 rounded-2xl shadow dark:bg-[#141212]  dark:text-white"
                  >
                    <p className=" my-auto flex items-center justify-center  font-bold dark:border-white text-xl md:text-3xl text-white bg-[#047077] md:p-3 p-2 rounded-full">
                      {(index + 1).toString().padStart(2, "0")}
                    </p>

                    <p className=" font-semibold my-auto w-[60%]">
                      {item.title}
                    </p>

                    <Link href={item.link} className="my-auto" target="_blank">
                      <div
                        className={`bg-[#047077] rounded-full md:p-4 p-2 flex items-center justify-center `}
                      >
                        <RiArrowRightWideLine
                          className={`${item.textbg} md:size-6 size-5 my-auto text-white`}
                        />
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
