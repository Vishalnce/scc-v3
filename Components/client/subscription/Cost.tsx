"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { FaCrown } from "react-icons/fa";
import { IoCheckmark } from "react-icons/io5";

type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error: {
    code?: string;
    description?: string;
    metadata?: { order_id?: string; payment_id?: string };
  };
};

type RazorpayCheckout = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailureResponse) => void) => void;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  handler: (response: RazorpaySuccessResponse) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

type CreateOrderResponse = {
  order?: { id: string; amount: number; currency: string; receipt: string };
  keyId?: string;
  customer?: { name: string; email: string };
  error?: string;
};

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existingScript = document.getElementById("razorpay-checkout-js");

    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Unable to load secure payment checkout.")),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load secure payment checkout."));
    document.body.appendChild(script);
  });
}

const plans = [
  {
    code: "PRO_MONTHLY",
    duration: "1 Month",
    price: 100,
    description: "Perfect for trying Pro features.",
    badge: "Flexible",
    featured: false,
  },
  {
    code: "PRO_TWO_MONTHLY",
    duration: "2 Months",
    price: 200,
    description: "Keep your preparation on track.",
    badge: "Popular",
    featured: true,
  },
  {
    code: "PRO_QUARTERLY",
    duration: "3 Months",
    price: 300,
    description: "Build a consistent study routine.",
    badge: "Best value",
    featured: false,
  },
  {
    code: "PRO_HALF_YEARLY",
    duration: "6 Months",
    price: 600,
    description: "Long-term access for serious preparation.",
    badge: "Long term",
    featured: false,
  },
] as const;

const benefits = [
  "Pro performance analysis",
  "AI scorecards and insights",
  "Premium test-series access",
];

export default function Cost() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false); // for login prompt modal
  const [creatingPlanCode, setCreatingPlanCode] = useState<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [createdPlanCode, setCreatedPlanCode] = useState<string | null>(null);
  const [showMembershipModal, setShowMembershipModal] = useState(false);
  const [isProMember, setIsProMember] = useState(false);

  const handlePlanClick = async (planCode: (typeof plans)[number]["code"]) => {
    if (status !== "authenticated") {
      setShowLoginPrompt(true);
      return;
    }

    setPaymentError(null);
    setCreatedPlanCode(null);
    setCreatingPlanCode(planCode);

    try {
      const response = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode,
          customer: {
            name: session?.user?.name ?? undefined,
            email: session?.user?.email ?? undefined,
          },
        }),
      });

      const data = (await response.json()) as CreateOrderResponse;

      if (!response.ok || !data.order || !data.keyId || !data.customer) {
        throw new Error(data.error || "Unable to start the payment. Please try again.");
      }

      await loadRazorpayCheckout();

      if (!window.Razorpay) {
        throw new Error("Secure payment checkout is unavailable. Please try again.");
      }

      const razorpay = new window.Razorpay({
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "SSC ExamLife",
        description: `${planCode.replace("PRO_", "").replaceAll("_", " ")} subscription`,
        order_id: data.order.id,
        prefill: data.customer,
        theme: { color: "#2fa4b3" },
        handler: async (paymentResponse) => {
          setVerifyingPayment(true);
          setPaymentError(null);

          try {
            const verifyResponse = await fetch("/api/payments/razorpay/verify-order", {
              method: "POST",
              credentials: "same-origin",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(paymentResponse),
            });
            const verifyData = (await verifyResponse.json()) as { error?: string };

            if (!verifyResponse.ok) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            // Refresh the signed NextAuth session after the backend has updated
            // the Subscription table. This does not require the user to log in again.
            const refreshedSession = await update();
            setIsProMember(Boolean(refreshedSession?.user.isPaid));
            setCreatedPlanCode(planCode);
            setShowMembershipModal(true);
          } catch (error) {
            setPaymentError(
              error instanceof Error ? error.message : "Payment verification failed.",
            );
          } finally {
            setVerifyingPayment(false);
          }
        },
      });

      razorpay.on("payment.failed", (failure) => {
        setPaymentError(
          failure.error.description || "Payment was not completed. Please try again.",
        );
      });
      razorpay.open();
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Unable to start the payment. Please try again.",
      );
    } finally {
      setCreatingPlanCode(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 dark:bg-[#1e1e1e] sm:py-16">
      <section className="mx-auto max-w-6xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            <FaCrown aria-hidden="true" /> SSC ExamLife Pro
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Choose the plan that fits your preparation
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Unlock deeper performance analysis, personalised insights and Pro
            test-series features.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <article
              key={plan.code}
              className={`relative flex min-h-[315px] flex-col rounded-2xl border p-5 shadow-sm transition-transform duration-200 hover:-translate-y-1 ${
                plan.featured
                  ? "border-violet-500 bg-violet-50 ring-1 ring-violet-500 dark:bg-violet-500/10"
                  : "border-slate-200 bg-white dark:border-slate-700 dark:bg-[#292929]"
              }`}
            >
              <span
                className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
                  plan.featured
                    ? "bg-violet-600 text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
                }`}
              >
                {plan.badge}
              </span>

              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                {plan.duration}
              </h2>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                ₹{plan.price}
              </p>
              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-600 dark:text-slate-300">
                {plan.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <IoCheckmark className="mt-0.5 shrink-0 text-emerald-500" size={17} />
                    {benefit}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                data-plan-code={plan.code}
                onClick={() => handlePlanClick(plan.code)}
                disabled={
                  status === "loading" ||
                  creatingPlanCode !== null ||
                  verifyingPayment
                }
                className={`mt-auto w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                  plan.featured
                    ? "bg-violet-600 hover:bg-violet-700"
                    : "bg-[#2fa4b3] hover:bg-[#258a96]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {creatingPlanCode === plan.code
                  ? "Preparing secure payment..."
                  : verifyingPayment
                    ? "Verifying payment..."
                  : `Choose ${plan.duration}`}
              </button>
            </article>
          ))}
        </div>

        {paymentError && (
          <p className="mx-auto mt-5 max-w-xl rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {paymentError}
          </p>
        )}
        {createdPlanCode && (
          <p className="mx-auto mt-5 max-w-xl rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            Payment verified. Your Pro subscription is now active.
          </p>
        )}

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Select a plan to continue securely with Razorpay.
        </p>
      </section>

      {showLoginPrompt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          role="presentation"
          onMouseDown={() => setShowLoginPrompt(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-required-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#292929]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2
              id="login-required-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Log in to continue
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Please log in or create an account before purchasing a Pro plan.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowLoginPrompt(false)}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Log in to continue
              </button>
            </div>
          </section>
        </div>
      )}

      {showMembershipModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          role="presentation"
          onMouseDown={() => setShowMembershipModal(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="membership-status-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl dark:bg-[#292929]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div
              className={`mx-auto flex size-12 items-center justify-center rounded-full text-xl ${
                isProMember
                  ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15"
                  : "bg-amber-100 text-amber-600 dark:bg-amber-500/15"
              }`}
            >
              <FaCrown aria-hidden="true" />
            </div>
            <h2
              id="membership-status-title"
              className="mt-4 text-lg font-bold text-slate-900 dark:text-white"
            >
              {isProMember ? "You are now Pro" : "Payment verified"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              {isProMember
                ? "Your Pro subscription is active and your premium features are unlocked."
                : "Your payment is verified. Your membership status is refreshing; please reload if it does not update shortly."}
            </p>
            <button
              type="button"
              onClick={() => setShowMembershipModal(false)}
              className="mt-6 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Continue
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
