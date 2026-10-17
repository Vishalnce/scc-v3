"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import React from "react";
import { LuLogOut, LuUser } from "react-icons/lu";
import { MdKeyboardArrowRight } from "react-icons/md";

interface EnglishMobileLoginProps {
  onClose?: () => void;
  className?: string;
}

function EnglishMobileLogin({ onClose, className = "" }: EnglishMobileLoginProps) {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className={`ml-auto flex items-center justify-end ${className}`}>
        <div className="h-9 w-24 animate-pulse rounded-2xl border border-[#d2eaec] bg-[#f0f9fa] dark:border-neutral-700 dark:bg-[#1F1F1F]" />
      </div>
    );
  }

  return (
    <div className={`ml-auto flex items-center justify-end ${className}`}>
      {status === "authenticated" ? (
        /* Logout pill button at the right end (no user / admin text displayed) */
        <button
          type="button"
          onClick={() => {
            signOut();
            onClose?.();
          }}
          className="flex items-center gap-2 rounded-2xl border border-[#d2eaec] bg-[#f0f9fa] px-3.5 py-1.5 shadow-2xs transition-all duration-200 hover:border-rose-300 hover:bg-rose-50 active:scale-95 dark:border-neutral-700 dark:bg-[#1F1F1F] dark:hover:border-rose-900/60 dark:hover:bg-rose-950/30"
          title="Logout"
        >
          <LuLogOut className="size-4 text-rose-600 dark:text-rose-400" />
          <span className="text-sm font-semibold text-slate-800 dark:text-white">Logout</span>
          <MdKeyboardArrowRight className="size-4 text-slate-500 dark:text-slate-400" />
        </button>
      ) : (
        /* Login pill button at the right end [ 👤 Login > ] */
        <Link
          href="/login"
          onClick={() => onClose?.()}
          className="flex items-center gap-2 rounded-2xl border border-[#d2eaec] bg-[#f0f9fa] px-3.5 py-1.5 shadow-2xs transition-all duration-200 hover:border-[#007076] hover:bg-[#e6f4f6] active:scale-95 dark:border-neutral-700 dark:bg-[#1F1F1F] dark:hover:border-neutral-600"
        >
          <LuUser className="size-4 text-[#007076] dark:text-[#2dd4bf]" />
          <span className="text-sm font-semibold text-slate-800 dark:text-white">Login</span>
          <MdKeyboardArrowRight className="size-4 text-slate-500 dark:text-slate-400" />
        </Link>
      )}
    </div>
  );
}

export default EnglishMobileLogin;
