"use client";
import React, { useState } from "react";

import Image from "next/image";
import Link from "next/link";
import SignUpForm from "./EmailSendForCreate";
import EmailSendForCreate from "./EmailSendForCreate";

export default function SignUp() {
  return (
    <>
      <div className=" dark:bg-[#313131] ">
        <EmailSendForCreate />
      </div>
    </>
  );
}
