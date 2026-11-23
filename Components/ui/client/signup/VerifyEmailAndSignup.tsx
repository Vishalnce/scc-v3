"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaEye, FaEyeSlash, FaRegUser } from "react-icons/fa";
import { MdLockOutline, MdOutlineMail } from "react-icons/md";
import { signIn } from "next-auth/react";

type VerificationResult = {
  verified?: boolean;
  email?: string;
  error?: string;
};

type SignupResult = {
  error?: string;
};

export default function VerifyEmailAndSignup() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const verifiedToken = useRef<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "verified" | "error">(
    "verifying",
  );
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("Verification link is missing its token.");
      return;
    }

    // Do not consume a single-use token twice in React Strict Mode.
    if (verifiedToken.current === token) return;
    verifiedToken.current = token;

    const verifyToken = async () => {
      try {
        const response = await fetch("/api/en/signup/verify-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const result = (await response
          .json()
          .catch(() => ({}))) as VerificationResult;

        if (!response.ok || result.verified !== true || !result.email) {
          setStatus("error");
          setError(
            result.error || "Verification link is invalid or has expired.",
          );
          return;
        }

        setEmail(result.email);
        setStatus("verified");
      } catch {
        setStatus("error");
        setError("Unable to verify your link. Please try again.");
      }
    };

    void verifyToken();
  }, [token]);

  const createAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setCreatingAccount(true);
    try {
      const response = await fetch("/api/en/signup/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first, last, email, password, confirmPassword }),
      });
      const result = (await response.json().catch(() => ({}))) as SignupResult;

      if (!response.ok) {
        setError(result.error || "Could not create your account.");
        return;
      }

      await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      router.push("/");
    } catch {
      setError("Could not create your account. Please try again.");
    } finally {
      setCreatingAccount(false);
    }
  };

  return (
    <main className="mx-auto my-8 w-[90%] max-w-2xl rounded-xl p-8 shadow-[0_0_9px_rgba(0,0,0,0.2)]">
      <h1 className="text-center font-montserrat text-3xl font-bold dark:text-white">
        Create an Account
      </h1>

      {status === "verifying" && (
        <p className="mt-6 text-center text-my-text-color">
          Verifying your email link...
        </p>
      )}

      {status === "error" && (
        <p className="mt-6 text-center text-sm text-red-500">{error}</p>
      )}

      {status === "verified" && (
        <form onSubmit={createAccount} className="mt-6 space-y-4">
          <p className="text-center text-sm font-medium text-green-600">
            Email verified: {email}
          </p>

          <div className="flex gap-4 max-sm:flex-col">
            <div className="relative w-full">
              <FaRegUser className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
              <input
                type="text"
                value={first}
                onChange={(event) => setFirst(event.target.value)}
                placeholder="First Name"
                required
                disabled={creatingAccount}
                className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 dark:bg-black"
              />
            </div>
            <div className="relative w-full">
              <FaRegUser className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
              <input
                type="text"
                value={last}
                onChange={(event) => setLast(event.target.value)}
                placeholder="Last Name"
                required
                disabled={creatingAccount}
                className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 dark:bg-black"
              />
            </div>
          </div>

          <div className="relative">
            <MdOutlineMail className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
            <input
              type="email"
              value={email}
              disabled
              className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 dark:bg-black"
            />
          </div>

          <div className="relative">
            <MdLockOutline className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              autoComplete="new-password"
              required
              disabled={creatingAccount}
              className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 pr-10 dark:bg-black"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </button>
          </div>

          <div className="relative">
            <MdLockOutline className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-my-text-color" />
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter Password"
              autoComplete="new-password"
              required
              disabled={creatingAccount}
              className="w-full rounded-md bg-[#F8FAFC] p-4 pl-10 dark:bg-black"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={creatingAccount}
            className="w-full rounded-3xl bg-[#047077] py-2 text-xl font-bold text-white disabled:opacity-60"
          >
            {creatingAccount ? "Creating account..." : "Sign Up"}
          </button>
        </form>
      )}
    </main>
  );
}
