"use client";

import React, { useEffect, useState, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { MdKeyboardArrowRight } from "react-icons/md";
import { PiCircleBold } from "react-icons/pi";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FaArrowRight } from "react-icons/fa";

type Item = {
  id: number;
  content: string;
  createdAt: string;
};

export default function OneLiner() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    slidesToScroll: 1,
    containScroll: "trimSnaps",
    align: "start",
  });

  const { data: session, status } = useSession();

  const [items, setItems] = useState<Item[]>([]);
  const [canNext, setCanNext] = useState(false);
  const [loading, setLoading] = useState(true);

  // fetch data
  useEffect(() => {
    const fetchOneLiner = async () => {
      try {
        const res = await fetch("/api/en/one-liner/client/?limit=10");

        if (!res.ok) throw new Error("Failed");

        const data = await res.json();
        setItems(data.contents || []);
      } catch (err) {
        console.error("one liner fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOneLiner();
  }, []);

  // update arrow button
  useEffect(() => {
    if (!emblaApi) return;

    const update = () => {
      setCanNext(emblaApi.canScrollNext());
    };

    update();
    emblaApi.on("select", update);
    emblaApi.on("reInit", update);

    return () => {
      emblaApi.off("select", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    emblaApi && emblaApi.scrollNext();
  }, [emblaApi]);

  function formatDate(dateString: string) {
    const date = new Date(dateString);

    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "long" });

    const getOrdinal = (n: number) => {
      if (n > 3 && n < 21) return "th";

      switch (n % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    };

    return `${day}${getOrdinal(day)} ${month}`;
  }

  return (
    <div className="bg-white dark:bg-[#1f1f1f]">
      <div className="max-w-[1400px]  flex flex-col mx-auto w-[90%] relative md:pb-10  max-md:pb-8  ">
        {/* heading */}
        <header className="flex justify-between py-4 max-md:py-1 ">
          <div className="flex flex-row gap-2">
            <p className="text-3xl max-md:text-2xl font-bold dark:text-white max-sm:w-[70%]  ">
              One-Liner Current Affairs
            </p>
          </div>

          <Link href={"/one-liner"}>
            <p className=" text-lg max-sm:text-sm  text-[#007076]   underline ">
              View All
            </p>
          </Link>
        </header>

        {/* carousel */}
        <div className="overflow-hidden relative mt-6 " ref={emblaRef}>
          <div className="flex gap-4 ">
            {loading ? (
              <p>Loading...</p>
            ) : (
              items.map((item, index) => (
                <div
                  key={item.id}
                  className="
    relative
    min-w-[40.333%]
    max-sm:min-w-[85%]
    pt-4
    pb-4
    pl-2
    pr-2
    border-2
    rounded-xl
    bg-[#F8FAFC]
    border-[#DADADA]
    shadow-[0_0_10px_rgba(0,0,0,0.1)]
    flex
    flex-row
    gap-4
    dark:bg-[#474849]
    dark:text-white
    min-w-0
   
  "
                >
                  {/* Number */}
                  <div className="shrink-0">
                    <span className="font-semibold text-3xl text-white bg-[#007076] px-2 py-2 rounded-xl">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Content */}
                  <div className=" flex-1">
                    <p className="font-medium md:text-lg line-clamp-2 break-words">
                      {item.content}
                    </p>

                    <div className="flex flex-row justify-between lg:w-[90%]  ">
                      <p className="text-[#6F6F6F] dark:text-white max-md:text-sm mt-2">
                        {formatDate(item.createdAt)}
                      </p>

                      <Link
                        href={`/one-liner`}
                        className="mt-2 ml-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#007076] text-white transition-all duration-200 hover:bg-[#00585d] hover:translate-x-0.5"
                      >
                        <FaArrowRight size={11} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* right scroll button */}
      </div>
    </div>
  );
}
