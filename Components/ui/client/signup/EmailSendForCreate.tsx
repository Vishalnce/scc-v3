"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { MdOutlineMail } from "react-icons/md";

type SignupFormProps = {
  email: string;
};

export default function SignUpForm() {
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const {
    register,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<SignupFormProps>();

  const sendVerificationEmail = async () => {
    const email = getValues("email")?.trim();

    if (!email) {
      setError("email", {
        type: "manual",
        message: "Enter your email first",
      });
      return;
    }

    setSendingVerification(true);
    try {
      const response = await fetch("/api/en/signup/send-verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setError("email", {
          type: "manual",
          message: result.error || "Could not send verification email",
        });
        return;
      }

      clearErrors("email");
      setVerificationSent(true);
    } catch {
      setError("email", {
        type: "manual",
        message: "Could not send verification email. Please try again.",
      });
    } finally {
      setSendingVerification(false);
    }
  };

  return (
    <div className="mx-auto my-8 flex w-[80%] flex-col items-center justify-center py-8 shadow-[0_0_9px_rgba(0,0,0,0.2)] max-md:w-[90%]">
      <p className="py-2 text-center font-montserrat text-4xl font-bold dark:text-white max-md:text-2xl">
        Create an Account
      </p>
      <p className="py-2 text-lg text-my-text-color">
        Verify your email to continue
      </p>

      <div className="w-[90%] pt-4">
        <div className="relative w-full">
          <MdOutlineMail className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
          <input
            type="email"
            {...register("email")}
            placeholder="Email"
            disabled={verificationSent}
            className={`w-full rounded-md bg-[#F8FAFC] p-4 pl-10 pr-10 focus:outline-none focus:ring-2 ${
              errors.email
                ? "border-red-500 focus:ring-red-500"
                : "focus:ring-blue-500"
            } dark:bg-black dark:placeholder-[#C2C2C2]`}
          />
        </div>

        {errors.email && (
          <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
        )}

        {!verificationSent ? (
          <button
            type="button"
            onClick={sendVerificationEmail}
            disabled={sendingVerification}
            className="mt-4 w-full rounded-3xl bg-[#047077] py-2 text-xl font-bold text-white disabled:opacity-60"
          >
            {sendingVerification ? "Sending..." : "Send verification email"}
          </button>
        ) : (
          <p className="mt-4 text-center text-sm font-medium text-my-text-color">
            Verification email sent. Open the link in your email to create your
            account.
          </p>
        )}
      </div>
    </div>
  );
}
