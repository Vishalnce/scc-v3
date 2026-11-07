"use client";

import { FormEvent, useState } from "react";

const supportedEmailDomains = new Set([
  "gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "live.com",
  "icloud.com", "aol.com", "proton.me", "protonmail.com", "zoho.com",
]);

function isSupportedEmail(email: string) {
  const [, domain] = email.match(/^[^\s@]+@([^\s@]+\.[^\s@]+)$/) || [];
  return Boolean(domain && supportedEmailDomains.has(domain));
}

function retryMessage(retryAfter: unknown) {
  if (typeof retryAfter !== "number" || retryAfter <= 0) return "";
  const minutes = Math.ceil(retryAfter / 60);
  return ` Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`;
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    setError("");
    setSuccess("");

    if (!isSupportedEmail(normalizedEmail)) {
      setError("Enter a supported email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/en/forgot-password/send-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: unknown;
        message?: unknown;
        retryAfter?: unknown;
      };
      const message = typeof result.message === "string" ? result.message : "";
      const errorMessage = typeof result.error === "string" ? result.error : "";

      if (!response.ok) {
        setError(
          `${errorMessage || "Unable to send the reset email. Please try again."}`,
        );
        return;
      }
      setSuccess(message || "Check your inbox for the password reset link.");
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto my-12 w-[90%] max-w-md rounded-xl p-8 shadow-[0_0_9px_rgba(0,0,0,0.2)]">
      <h1 className="text-center text-3xl font-bold dark:text-white">Forgot Password</h1>
      <p className="mt-2 text-center text-my-text-color">
        Enter your registered email address and we&apos;ll send you a password reset link.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" autoComplete="email" disabled={loading} required className="w-full rounded-md bg-[#F8FAFC] p-4 dark:bg-black" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}
        <button type="submit" disabled={loading} className="w-full rounded-3xl bg-[#047077] py-3 font-bold text-white disabled:opacity-60">
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </main>
  );
}
