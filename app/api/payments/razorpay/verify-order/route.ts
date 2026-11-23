import { NEXT_AUTH } from "@/lib/auth";
import db from "@/lib/db";
import { createHmac, timingSafeEqual } from "crypto";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PLAN_DURATIONS: Record<string, number> = {
  PRO_MONTHLY: 1,
  PRO_TWO_MONTHLY: 2,
  PRO_QUARTERLY: 3,
  PRO_HALF_YEARLY: 6,
  PRO_YEARLY: 12,
};

type RazorpayPaymentResponse = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function formatPlan(planCode: string) {
  return planCode
    .replace(/^PRO_/, "Pro ")
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatAmount(amountInPaise: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amountInPaise / 100);
}

export async function POST(request: Request) {
  try {
    // This verifies the signed NextAuth cookie on the server.
    const session = await getServerSession(NEXT_AUTH);
    const sessionUserId = session?.user?.id;
    const sessionEmail = session?.user?.email;

    if (!sessionUserId && !sessionEmail) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const user = await db.user.findUnique({
      where: sessionEmail ? { email: sessionEmail } : { id: sessionUserId! },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User account was not found." }, { status: 401 });
    }

    const userId = user.id;

    const body: unknown = await request.json();
    const payload = body as Record<string, unknown>;
    const paymentId = payload?.razorpay_payment_id;
    const razorpayOrderId = payload?.razorpay_order_id;
    const razorpaySignature = payload?.razorpay_signature;

    if (
      !isNonEmptyString(paymentId) ||
      !isNonEmptyString(razorpayOrderId) ||
      !isNonEmptyString(razorpaySignature)
    ) {
      return NextResponse.json({ error: "Invalid payment verification data." }, { status: 400 });
    }

    const razorpaySecret = process.env.RAZORPAY_SECRET;
    const razorpayKeyId = process.env.RAZORPAY_API_KEY;
    const razorpayBaseUrl = process.env.RAZORPAY_URL || "https://api.razorpay.com/v1";

    if (!razorpaySecret || !razorpayKeyId) {
      console.error("Razorpay credentials are not configured.");
      return NextResponse.json({ error: "Payments are temporarily unavailable." }, { status: 503 });
    }

    // Razorpay signs exactly: razorpay_order_id + "|" + razorpay_payment_id.
    const expectedSignature = createHmac("sha256", razorpaySecret)
      .update(`${razorpayOrderId}|${paymentId}`)
      .digest("hex");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    const receivedBuffer = Buffer.from(razorpaySignature, "utf8");

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
    }

    const paymentOrder = await db.paymentOrder.findUnique({
      where: { razorpayOrderId },
    });

    if (!paymentOrder || paymentOrder.userId !== userId) {
      return NextResponse.json({ error: "Payment order was not found." }, { status: 404 });
    }

    if (paymentOrder.status === "PAID") {
      return NextResponse.json({ success: true, alreadyProcessed: true });
    }

    // A valid signature proves Checkout's response was created by Razorpay.
    // This API lookup additionally confirms that the payment is captured,
    // belongs to this order, and matches the trusted amount in our database.
    const paymentResponse = await fetch(
      `${razorpayBaseUrl.replace(/\/$/, "")}/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${razorpayKeyId}:${razorpaySecret}`).toString("base64")}`,
        },
        cache: "no-store",
      },
    );

    if (!paymentResponse.ok) {
      console.error("Unable to fetch Razorpay payment:", paymentResponse.status);
      return NextResponse.json({ error: "Unable to confirm payment status." }, { status: 502 });
    }

    const razorpayPayment = (await paymentResponse.json()) as RazorpayPaymentResponse;

    if (
      razorpayPayment.id !== paymentId ||
      razorpayPayment.order_id !== paymentOrder.razorpayOrderId ||
      razorpayPayment.amount !== paymentOrder.amount ||
      razorpayPayment.currency !== paymentOrder.currency
    ) {
      console.error("Razorpay payment did not match the local payment order.", {
        paymentId,
        razorpayOrderId,
      });
      return NextResponse.json({ error: "Payment details could not be confirmed." }, { status: 400 });
    }

    if (razorpayPayment.status !== "captured") {
      return NextResponse.json(
        { error: "Payment is not captured yet. Please wait a moment and try again." },
        { status: 409 },
      );
    }

    const durationMonths = PLAN_DURATIONS[paymentOrder.planCode];
    if (!durationMonths) {
      console.error("Unknown paid plan code:", paymentOrder.planCode);
      return NextResponse.json({ error: "Subscription plan could not be confirmed." }, { status: 500 });
    }

    const now = new Date();

    await db.$transaction(async (tx) => {
      const payment = await tx.payment.upsert({
        where: { razorpayPaymentId: paymentId },
        update: {
          status: "CAPTURED",
          method: razorpayPayment.method ?? null,
          verifiedAt: now,
          capturedAt: now,
        },
        create: {
          userId,
          orderId: paymentOrder.id,
          provider: "RAZORPAY",
          status: "CAPTURED",
          razorpayPaymentId: paymentId,
          razorpayOrderId,
          method: razorpayPayment.method ?? null,
          amount: paymentOrder.amount,
          currency: paymentOrder.currency,
          verifiedAt: now,
          capturedAt: now,
        },
      });

      await tx.paymentOrder.update({
        where: { id: paymentOrder.id },
        data: { status: "PAID" },
      });

      const currentSubscription = await tx.subscription.findFirst({
        where: { userId, active: true, endsAt: { gt: now } },
        orderBy: { endsAt: "desc" },
      });
      const startsAt = currentSubscription?.endsAt ?? now;
      const endsAt = addMonths(startsAt, durationMonths);

      await tx.subscription.upsert({
        where: { paymentId: payment.id },
        update: { active: true, startsAt, endsAt },
        create: {
          userId,
          planCode: paymentOrder.planCode,
          paymentId: payment.id,
          startsAt,
          endsAt,
        },
      });
    });

    // This is deliberately outside the transaction: a Resend outage must not
    // roll back an already captured payment or an activated subscription.
    let emailSent = false;
    try {
      if (!process.env.EMAIL_PROVIDER) {
        console.error("Payment confirmation email was not sent: EMAIL_PROVIDER is not configured.");
      } else {
        const paymentEmailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.EMAIL_PROVIDER}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from:
              process.env.RESEND_FROM_EMAIL ||
              "SSC ExamLife <onboarding@resend.dev>",
            to: [user.email],
            subject: "Payment successful — SSC ExamLife",
            html: `
              <h2>Payment successful</h2>
              <p>Your SSC ExamLife subscription is now active.</p>
              <table cellpadding="6" cellspacing="0" border="0">
                <tr><td><strong>Plan</strong></td><td>${formatPlan(paymentOrder.planCode)}</td></tr>
                <tr><td><strong>Amount paid</strong></td><td>${formatAmount(paymentOrder.amount, paymentOrder.currency)}</td></tr>
                <tr><td><strong>Payment ID</strong></td><td>${paymentId}</td></tr>
                <tr><td><strong>Order ID</strong></td><td>${razorpayOrderId}</td></tr>
                <tr><td><strong>Payment method</strong></td><td>${razorpayPayment.method ?? "Not available"}</td></tr>
                <tr><td><strong>Paid on</strong></td><td>${now.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td></tr>
              </table>
            `,
          }),
        });

        if (paymentEmailResponse.ok) {
          emailSent = true;
        } else {
          const resendError = await paymentEmailResponse.text().catch(() => "");
          console.error("Payment confirmation email failed:", {
            status: paymentEmailResponse.status,
            resendError,
            paymentId,
          });
        }
      }
    } catch (emailError) {
      console.error("Payment confirmation email request failed:", {
        emailError,
        paymentId,
      });
    }

    return NextResponse.json({ success: true, emailSent });
  } catch (error) {
    console.error("Razorpay payment verification failed:", error);
    return NextResponse.json({ error: "Unable to verify the payment." }, { status: 500 });
  }
}
