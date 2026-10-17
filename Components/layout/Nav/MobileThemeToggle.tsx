"use client";

import { useTheme } from "next-themes";
import { IoMoon, IoSunnyOutline } from "react-icons/io5";

function MobileThemeToggle()  {
   const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <div className="flex h-8 w-[130px] items-center justify-between rounded-full bg-[#F4F4FC] px-2 shadow-sm dark:bg-black">
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-label="Use light theme"
        className="flex h-6 w-6 items-center justify-center rounded-full"
      >
        <IoSunnyOutline className="size-[19px] text-amber-400" />
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="relative h-6 w-10 rounded-full bg-[#1197a3]"
      >
        <span
          className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            resolvedTheme === "dark" ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-label="Use dark theme"
        className="flex h-6 w-6 items-center justify-center rounded-full"
      >
        <IoMoon className="size-[18px] text-slate-500" />
      </button>
    </div>
  );
  
}

export default MobileThemeToggle
