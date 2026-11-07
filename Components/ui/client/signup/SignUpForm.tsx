"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash, FaRegUser } from "react-icons/fa";
import { MdLockOutline, MdOutlineMail } from "react-icons/md";
import { useRouter } from "next/navigation";

type SignupFormProps = {
  first: string;
  last: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false); // State to track if the verification email is being sent
  const [verificationSent, setVerificationSent] = useState(false); // State to track if the verification email has been sent
  const [verificationEmail, setVerificationEmail] = useState(""); // State to store the email for which verification was sent
  const [verificationSeconds, setVerificationSeconds] = useState(0); // State to track the countdown for verification
  const [emailVerified, setEmailVerified] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<SignupFormProps>();

  const router = useRouter();

  useEffect(() => {
    if (!verificationSent || emailVerified) return;

    if (verificationSeconds <= 0) {
      setVerificationSent(false);
      setError("email", {
        type: "manual",
        message: "Verification link expired. Send a new link.",
      });
      return;
    }

    const timer = window.setInterval(() => {
      setVerificationSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [emailVerified, setError, verificationSeconds, verificationSent]);

  useEffect(() => {
    if (!verificationSent || emailVerified || !verificationEmail) return;

    const checkVerification = async () => {
      try {
        const response = await fetch(
          `/api/en/signup/client?email=${encodeURIComponent(verificationEmail)}`,
        );
        const result = (await response.json()) as { verified?: boolean };

        if (response.ok && result.verified === true) {
          setEmailVerified(true);
          setVerificationSent(false);
          setVerificationSeconds(0);
        }
      } catch {
        // Keep polling until the timer expires.
      }
    };

    const poller = window.setInterval(checkVerification, 3000);
    checkVerification();

    return () => window.clearInterval(poller);
  }, [emailVerified, verificationEmail, verificationSent]);

  const sendVerificationEmail = async () => {
    const email = getValues("email")?.trim();
    if (!email)
      return setError("email", {
        type: "manual",
        message: "Enter your email first",
      });
    if (
      !/^[^\s@]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com|live\.com|icloud\.com|aol\.com|proton\.me|protonmail\.com|zoho\.com)$/i.test(
        email,
      )
    ) {
      return setError("email", {
        type: "manual",
        message: "Use a supported email provider",
      });
    }

    setSendingVerification(true);
    const res = await fetch("/api/en/signup/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const result = await res.json();
    setSendingVerification(false);

    if (!res.ok) {
      return setError("email", { type: "manual", message: result.error });
    }

    clearErrors("email");
    if (result.verified === true) {
      setEmailVerified(true);
      return;
    }

    setVerificationEmail(email.toLowerCase());
    setVerificationSeconds(120);
    setVerificationSent(true);
  };

  const signupFormData = async (data: SignupFormProps) => {
    try {
      const res = await fetch(`/api/en/signup/client`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      //  EMAIL ALREADY EXISTS
      if (!res.ok) {
        if (result.error === "Email already exists") {
          setError("email", {
            type: "manual",
            message: "Email already exists",
          });
        } else {
          setError("email", { type: "manual", message: result.error });
        }
        return; // STOP HERE
      }

      //  SUCCESS → redirect
      router.push("/login");
    } catch (error) {
      console.error("Signup error:", error);
    }
  };

  return (
    <>
      <div className="flex flex-col items-center justify-center py-8 w-[80%] max-md:w-[90%] my-8 mx-auto shadow-[0_0_9px_rgba(0,0,0,0.2)] ">
        <p className="py-2 font-bold text-4xl font-montserrat dark:text-white max-md:text-center max-md:text-2xl">
          Create an Account
        </p>

        <div className="flex flex-row items-center gap-8 py-2">
          {/* <div className="rounded-full p-2 bg-white shadow-2xl dark:bg-black">
            <div
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="rounded-full p-1 bg-white shadow-2xl dark:bg-black hover:cursor-pointer"
            >
              <FcGoogle className="text-[#0E76FD] size-6" />
            </div>
          </div> */}
        </div>

        <p className="py-2 text-lg text-my-text-color">
          or use your email for Registration
        </p>

        <form onSubmit={handleSubmit(signupFormData)} className=" w-[90%]">
          <div className="flex flex-col gap-4 w-full   pt-4">
            {/* First + Last name */}
            {emailVerified && (
              <div className="flex flex-row gap-5">
                <div className="relative w-full">
                  <FaRegUser className="absolute left-3 top-1/2 -translate-y-1/2 text-my-text-color size-5" />
                  <input
                    type="text"
                    {...register("first")}
                    placeholder="First Name"
                    className="p-4 pl-10 pr-10 w-full bg-[#F8FAFC] rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-black dark:placeholder-[#C2C2C2]"
                  />
                </div>

                <div className="relative w-full">
                  <FaRegUser className="absolute left-3 top-1/2 -translate-y-1/2 text-my-text-color size-5" />
                  <input
                    type="text"
                    {...register("last")}
                    placeholder="Last Name"
                    className="p-4 pl-10 pr-10 w-full bg-[#F8FAFC] rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-black dark:placeholder-[#C2C2C2]"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="relative w-full">
              <MdOutlineMail className="absolute left-3 top-1/2 -translate-y-1/2 text-my-text-color size-5" />
              <input
                type="email"
                {...register("email")}
                placeholder="Email"
                disabled={emailVerified || verificationSent}
                className={`p-4 pl-10 pr-10 w-full bg-[#F8FAFC] rounded-md focus:outline-none focus:ring-2 ${
                  errors.email
                    ? "focus:ring-red-500 border-red-500"
                    : "focus:ring-blue-500"
                } dark:bg-black dark:placeholder-[#C2C2C2]`}
              />

              {/* ❌ Display Email Error */}
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {!emailVerified && !verificationSent && (
              <button
                type="button"
                onClick={sendVerificationEmail}
                disabled={sendingVerification}
                className="rounded-3xl bg-[#047077] py-2 font-bold text-xl text-white disabled:opacity-60"
              >
                {sendingVerification ? "Sending..." : "Verify email"}
              </button>
            )}

            {!emailVerified && verificationSent && (
              <p className="text-center text-sm font-medium text-my-text-color">
                Verification link sent. Check your email. Waiting for
                verification: {Math.floor(verificationSeconds / 60)}:
                {String(verificationSeconds % 60).padStart(2, "0")}
              </p>
            )}

            {emailVerified && (
              <p className="text-sm font-medium text-green-600">
                Email verified. Create your password.
              </p>
            )}

            {/* Password */}
            {emailVerified && (
              <>
                <div className="relative">
                  <MdLockOutline className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-my-text-color" />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="Password"
                    className="p-4 pl-10 pr-10 w-full bg-[#F8FAFC] rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-black dark:placeholder-[#C2C2C2]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <FaEye /> : <FaEyeSlash />}
                  </button>
                </div>

                <div className="relative">
                  <MdLockOutline className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-my-text-color" />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("confirmPassword", {
                      validate: (value) =>
                        value === getValues("password") ||
                        "Passwords do not match",
                    })}
                    placeholder="Re-enter Password"
                    className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-black dark:placeholder-[#C2C2C2]"
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-500">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="bg-[#047077] rounded-3xl py-2 transition-all duration-300 ease-in-out transform hover:scale-101 hover:shadow-lg"
                >
                  <p className="font-bold text-xl text-white">Sign Up</p>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
