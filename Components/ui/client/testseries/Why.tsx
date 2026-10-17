import React from "react";
import { BsGraphUpArrow } from "react-icons/bs";
import { CgDanger } from "react-icons/cg";
import { FaRegCheckCircle, FaRegClock, FaRegThumbsUp } from "react-icons/fa";
import { IoIosTimer } from "react-icons/io";
import { IoBookOutline } from "react-icons/io5";
import { LuPlay } from "react-icons/lu";
import { TbTargetArrow } from "react-icons/tb";

function Why() {
  return (
    <div className=" mx-auto  dark:bg-[#141212]   flex rounded-xl flex-col shadow-[0_0_9px_rgba(0,0,0,0.2)]  py-2">
      <div
        className=" w-full flex  flex-col my-4 
          "
          
      >
        {/* heading */}
        <div className="flex flex-col my-4   max-md:w-[90%] w-[95%] mx-auto">
          <p className="font-bold text-2xl dark:text-white">Why Choose Us?</p>
          <p className="text-[#6F6F6F] dark:text-white">Practice with exam-accurate tests, track your progress with detailed analytics</p>
        </div>

        {/* cards */}

        <div className="grid grid-cols-1 max-md:grid-cols-1 gap-1  w-[90%] mx-auto">
     

          <div className="grid grid-cols-1 gap-2">

             {/* Item 0 */}
            <div className="flex flex-row py-2 gap-3 sm:gap-4 items-start sm:items-center">
              <div
                className="bg-[#F3E6FF] rounded-full 
                    p-2 sm:p-3 md:p-4 
                    shrink-0 flex items-center justify-center"
              >
                <TbTargetArrow className="text-[#9F38D6]  max-md:size-10 md:size-8" />
              </div>

              <div>
                <p className="font-bold  text-xl dark:text-white">
                Exam-Aligned Structure
                </p>
                <p className="text-[#6F6F6F] text-base   max-md:text-sm leading-snug dark:text-white">
                 Every Test follows the latest SSC CGL pattern with accurate timing, question distribution, and difficulty level.
                </p>
              </div>
            </div>
            {/* Item 1 */}
            <div className="flex flex-row py-2 gap-3 sm:gap-4 items-start sm:items-center">
              <div
                className="bg-[#EBFFE4] rounded-full 
                    p-2 sm:p-3 md:p-4 
                    shrink-0 flex items-center justify-center"
              >
              <BsGraphUpArrow className="text-[#11C352] max-md:size-10 md:size-8" />
              </div>

              <div>
                <p className="font-bold  text-xl dark:text-white">
                Performance Analytics
                </p>
                <p className="text-[#6F6F6F] text-base   max-md:text-sm leading-snug dark:text-white">
                  Get detailed insights on your strengths, weak areas, and improvement trajectory with every attempt.
                </p>
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex flex-row py-2 gap-3 sm:gap-4 items-start sm:items-center">
              <div
                className="bg-[#FDE9E9] rounded-full 
                    p-2 sm:p-3 md:p-4 
                    shrink-0 flex items-center justify-center"
              >
               <IoIosTimer className="text-[#F14343] size-4  max-md:size-10 md:size-8" />
              </div>

              <div>
                <p className="font-bold  text-xl dark:text-white">
               Time Management Training
                </p>
                <p className="text-[#6F6F6F] text-base    max-md:text-sm leading-snug dark:text-white">
                  Practice under real exam conditions and develop the speed and accuracy needed to crack SSC CGL.
                </p>
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex flex-row py-2 gap-3 sm:gap-4 items-start sm:items-center">
              <div
                className="bg-[#E9F3FF] rounded-full 
                    p-2 sm:p-3 md:p-4 
                    shrink-0 flex items-center justify-center"
              >
               <IoBookOutline className="text-[#24B3CB] size-4   max-md:text-sm max-md:size-10 md:size-8" />
              </div>

              <div>
                <p className="font-bold  text-xl dark:text-white">
          Subject-wise Practice
                </p>
                <p className="text-[#6F6F6F] text-base max-md:text-sm leading-snug dark:text-white">
                  Focus on individual subjects or take full tests. Build concepts first, then test comprehensively.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    
    </div>
  );
}

export default Why;
