"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

type ApiResult = {
  error?: unknown;
  message?: unknown;
};

function getMessage(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

export default function VerifyForgotPassword() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const verifiedToken = useRef<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "verified" | "error" | "updated">("verifying");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("Verification link is missing its token.");
      return;
    }

    // React Strict Mode runs effects twice in development. A reset token is
    // single-use, so never send the same token to the verification API twice.
    if (verifiedToken.current === token) return;
    verifiedToken.current = token;

    const verifyToken = async () => {
      setStatus("verifying");
      setError("");
      try {
        const response = await fetch("/api/en/forgot-password/verify-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ token }),
        });
        const result = (await response.json().catch(() => ({}))) as ApiResult;

        if (!response.ok) {
          setStatus("error");
          setError(getMessage(result.error, "Could not verify the password reset link."));
          return;
        }

        setMessage(getMessage(result.message, "Email verified. Choose a new password."));
        setStatus("verified");
      } catch {
        setStatus("error");
        setError("Unable to connect. Please try again.");
      }
    };

    void verifyToken();
  }, [token]);

  const updatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!password || !confirmPassword) {
      setError("Enter and confirm your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch("/api/en/forgot-password/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password, confirmPassword }),
      });
      const result = (await response.json().catch(() => ({}))) as ApiResult;

      if (!response.ok) {
        setError(getMessage(result.error, "Could not update your password."));
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setMessage(getMessage(result.message, "Password updated successfully."));
      setStatus("updated");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <main className="mx-auto my-12 w-[90%] max-w-md rounded-xl p-8 shadow-[0_0_9px_rgba(0,0,0,0.2)]">
      <h1 className="text-center text-3xl font-bold dark:text-white">Reset Password</h1>

      {status === "verifying" && (
        <p className="mt-6 text-center text-my-text-color">Verifying your reset link...</p>
      )}

      {status === "error" && (
        <div className="mt-6 space-y-4 text-center">
          <p className="text-sm text-red-500">{error}</p>
          <Link href="/forgot-password" className="text-sm underline text-[#047077]">
            Request a new reset link
          </Link>
        </div>
      )}

      {status === "updated" && (
        <div className="mt-6 space-y-4 text-center">
          <p className="text-sm text-green-600">{message}</p>
          <Link href="/login" className="text-sm underline text-[#047077]">
            Go to login
          </Link>
        </div>
      )}

      {status === "verified" && (
        <form onSubmit={updatePassword} className="mt-6 space-y-4">
          <p className="text-center text-sm text-green-600">{message}</p>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            disabled={updating}
            required
            className="w-full rounded-md bg-[#F8FAFC] p-4 dark:bg-black"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
            disabled={updating}
            required
            className="w-full rounded-md bg-[#F8FAFC] p-4 dark:bg-black"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={updating}
            className="w-full rounded-3xl bg-[#047077] py-3 font-bold text-white disabled:opacity-60"
          >
            {updating ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </main>
  );
}
