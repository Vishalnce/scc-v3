import { createHash, randomBytes } from "crypto";
import db from "@/lib/db";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

const MAX_ATTEMPTS = 4;
const ATTEMPT_WINDOW_SECONDS = 10 * 60;
const BLOCK_TIME_SECONDS = 2 * 60 * 60;
const TOKEN_TIME_SECONDS = 15 * 60;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    // Validate email format
    if (!isAllowedEmail(email)) {
      return NextResponse.json(
        { error: "Use a supported email provider" },
        { status: 400 },
      );
    }

    // Check if email service is configured

    if (!process.env.EMAIL_PROVIDER) {
      return NextResponse.json(
        { error: "Email service is not configured" },
        { status: 500 },
      );
    }

    // Check if user exists
    const redis = await getRedis();
    const attemptsKey = `forgot:attempts:${email}`;
    const blockedKey = `forgot:blocked:${email}`;
    const emailSentKey = `forgot:email-sent:${email}`;
    const blockedFor = await redis.ttl(blockedKey);

    if (blockedFor > 0) {
      return NextResponse.json(
        { error: "Too many reset requests. Try again later.", retryAfter: blockedFor },
        { status: 429 },
      );
    }

    // Repair an unexpected Redis key without an expiry, so it cannot block
    // a user permanently.
    if (blockedFor === -1) await redis.del(blockedKey);

    const emailSentFor = await redis.ttl(emailSentKey);
    if (emailSentFor > 0) {
      return NextResponse.json({
        success: true,
        alreadySent: true,
        message: "A password reset link was already sent. Check your inbox.",
        retryAfter: emailSentFor,
      });
    }

    // A key without an expiry would prevent resets indefinitely, so remove it.
    if (emailSentFor === -1) await redis.del(emailSentKey);

    // INCR is atomic: the first four requests in this time window can send
    // email; the fifth request creates a temporary block.
    const attempts = await redis.incr(attemptsKey);
    if (attempts === 1) await redis.expire(attemptsKey, ATTEMPT_WINDOW_SECONDS);

    if (attempts > MAX_ATTEMPTS) {
      await redis.set(blockedKey, "true", { EX: BLOCK_TIME_SECONDS });
      return NextResponse.json(
        {
          error: "Too many reset requests. Try again later.",
          retryAfter: BLOCK_TIME_SECONDS,
        },
        { status: 429 },
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email" },
        { status: 404 },
      );
    }

    const token = randomBytes(32).toString("hex");
    const tokenKey = `forgot:token:${hashToken(token)}`;

    await redis.set(tokenKey, email, { EX: TOKEN_TIME_SECONDS });
    await redis.set(`forgot:verified:${email}`, "false", { EX: TOKEN_TIME_SECONDS });

    const siteUrl = (
      process.env.SITE_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.sscexamli.info"
    ).replace(/\/$/, "");
    const verifyUrl = `${siteUrl}/forgot-password/verify?token=${encodeURIComponent(token)}`;

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.EMAIL_PROVIDER}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "SSC ExamLife <onboarding@resend.dev>",
        to: [email],
        subject: "Reset your SSC ExamLife password",
        html: `<p>Click the link below to reset your SSC ExamLife password.</p><p><a href="${verifyUrl}">Reset password</a></p><p>This link expires in 15 minutes.</p>`,
      }),
    });

    if (!emailResponse.ok) {
      const error = await emailResponse.json().catch(() => ({}));
      console.error("Password reset email error:", error);
      await redis.del(tokenKey);
      await redis.del(`forgot:verified:${email}`);
      return NextResponse.json(
        { error: "Could not send the reset email" },
        { status: 502 },
      );
    }

    // Only mark the email as sent after Resend accepted it. The marker expires
    // with the token, so a fresh link can be requested after 15 minutes.
    await redis.set(emailSentKey, "true", { EX: TOKEN_TIME_SECONDS });

    return NextResponse.json({
      success: true,
      message: "Password reset link sent",
    });
  } catch (error) {
    console.error("Forgot-password send-token error:", error);
    return NextResponse.json(
      { error: "Could not process the password reset request" },
      { status: 500 },
    );
  }
}
