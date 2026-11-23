import { NEXT_AUTH } from "@/lib/auth";
import db from "@/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const PLANS = {
  PRO_MONTHLY: { amount: 10_000, durationMonths: 1 },
  PRO_TWO_MONTHLY: { amount: 20_000, durationMonths: 2 },
  PRO_QUARTERLY: { amount: 30_000, durationMonths: 3 },
  PRO_HALF_YEARLY: { amount: 60_000, durationMonths: 6 },
} as const;

type PlanCode = keyof typeof PLANS;

type RazorpayOrderResponse = {
  entity: "order";
  id: string;
  amount: number;
  amount_due: number;
  amount_paid: number;
  attempts: number;
  created_at: number;
  currency: string;
  notes: Record<string, string>;
  offer_id: string | null;
  receipt: string;
  status: "created" | "attempted" | "paid";
};

type RazorpayErrorResponse = {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    step?: string;
    reason?: string;
    field?: string;
  };
};

function isPlanCode(value: unknown): value is PlanCode {
  return typeof value === "string" && value in PLANS;
}

function safeNote(value: string) {
  return value.replace(/[\r\n]/g, " ").trim().slice(0, 256);
}

export async function POST(request: Request) {
  try {
    // getServerSession verifies the signed NextAuth session cookie on the server.
    const session = await getServerSession(NEXT_AUTH);
    const sessionUserId = session?.user?.id;
    const sessionEmail = session?.user?.email;

    if (!sessionUserId && !sessionEmail) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const planCode =
      typeof body === "object" && body !== null && "planCode" in body
        ? body.planCode
        : undefined;

    if (!isPlanCode(planCode)) {
      return NextResponse.json({ error: "Invalid subscription plan." }, { status: 400 });
    }

    const razorpayKeyId = process.env.RAZORPAY_API_KEY;
    const razorpayKeySecret = process.env.RAZORPAY_SECRET;
    const razorpayBaseUrl = process.env.RAZORPAY_URL || "https://api.razorpay.com/v1";

    if (!razorpayKeyId || !razorpayKeySecret) {
      console.error("Razorpay credentials are not configured.");
      return NextResponse.json({ error: "Payments are temporarily unavailable." }, { status: 503 });
    }

    // Fetch the current user from the database. Do not trust name/email sent by the browser.
    const user = await db.user.findUnique({
      // OAuth providers can expose their provider ID in session.user.id.
      // Email is a signed NextAuth session claim and is unique in our User table.
      where: sessionEmail ? { email: sessionEmail } : { id: sessionUserId! },
      select: { id: true, first: true, last: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User account was not found." }, { status: 401 });
    }

    const plan = PLANS[planCode];
    const receipt = `pay_${randomUUID().replaceAll("-", "").slice(0, 28)}`;
    const customerName = safeNote(`${user.first} ${user.last}`);
    const customerEmail = safeNote(user.email);

    const razorpayResponse = await fetch(
      `${razorpayBaseUrl.replace(/\/$/, "")}/orders`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: plan.amount,
          currency: "INR",
          receipt,
          notes: {
            user_id: user.id,
            customer_name: customerName,
            customer_email: customerEmail,
            plan_code: planCode,
          },
        }),
        cache: "no-store",
      },
    );

    if (!razorpayResponse.ok) {
      const razorpayError = (await razorpayResponse
        .json()
        .catch(() => null)) as RazorpayErrorResponse | null;

      console.error("Razorpay order creation failed:", {
        httpStatus: razorpayResponse.status,
        code: razorpayError?.error?.code,
        description: razorpayError?.error?.description,
        source: razorpayError?.error?.source,
        step: razorpayError?.error?.step,
        reason: razorpayError?.error?.reason,
        field: razorpayError?.error?.field,
      });

      return NextResponse.json(
        {
          error: "Unable to create the payment order. Please try again.",
          code: "PAYMENT_PROVIDER_ERROR",
        },
        { status: 502 },
      );
    }

    const razorpayOrder = (await razorpayResponse.json()) as RazorpayOrderResponse;

    if (
      !razorpayOrder.id ||
      razorpayOrder.entity !== "order" ||
      razorpayOrder.amount !== plan.amount ||
      razorpayOrder.amount_due !== plan.amount ||
      razorpayOrder.amount_paid !== 0 ||
      razorpayOrder.currency !== "INR"
      || razorpayOrder.receipt !== receipt
      || razorpayOrder.status !== "created"
    ) {
      console.error("Razorpay returned an unexpected order response.", razorpayOrder);
      return NextResponse.json({ error: "Unable to validate the payment order." }, { status: 502 });
    }

    await db.paymentOrder.create({
      data: {
        userId: user.id,
        planCode,
        amount: plan.amount,
        currency: "INR",
        razorpayOrderId: razorpayOrder.id,
        receipt,
        status: "CREATED",
      },
    });

    return NextResponse.json(
      {
        order: {
          id: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          receipt: razorpayOrder.receipt,
        },
        keyId: razorpayKeyId,
        customer: { name: customerName, email: customerEmail },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create Razorpay order failed:", error);
    return NextResponse.json({ error: "Unable to start the payment." }, { status: 500 });
  }
}
