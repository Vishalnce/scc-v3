import { createHash, randomBytes } from "crypto";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

const MAX_ATTEMPTS = 3;
const BLOCK_TIME_SECONDS = 2 * 60 * 60;
const TOKEN_TIME_SECONDS = 10 * 60;
const HASH_TOKEN_TIME_SECONDS = 2 * 60;
const ATTEMPT_TIME_SECONDS = 10 * 60;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}


/// this handler for sending email verification link to the user email address
export async function POST(req: NextRequest) {
  try {
    const { email } = (await req.json()) as { email?: unknown };
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!isAllowedEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: "Use a supported email provider" },
        { status: 400 },
      );
    }

    if (!process.env.EMAIL_PROVIDER) {
      return NextResponse.json(
        { error: "Email service is not configured" },
        { status: 500 },
      );
    }

    const redis = await getRedis();
    const verifiedKey = `otp:verified:${normalizedEmail}`;
    const verified = await redis.get(verifiedKey);

    if (verified === "true") {
      return NextResponse.json({
        success: true,
        verified: true,
        message: "Email is already verified",
      });
    }

    const blockedUntilKey = `otp:blockeduntil:${normalizedEmail}`;
    const attemptsKey = `otp:attempts:${normalizedEmail}`;
    const blockTimeLeft = await redis.ttl(blockedUntilKey);

    if (blockTimeLeft > 0) {
      return NextResponse.json(
        { error: "Try again after some time", retryAfter: blockTimeLeft },
        { status: 429 },
      );
    }

    if (blockTimeLeft === -1) {
      await redis.del(blockedUntilKey);
    }

    const attempts = Number((await redis.get(attemptsKey)) ?? 0);
    if (attempts >= MAX_ATTEMPTS) {
      await redis.set(blockedUntilKey, "true", { EX: BLOCK_TIME_SECONDS });
      return NextResponse.json(
        {
          error: "Too many verification attempts. Try again later",
          retryAfter: BLOCK_TIME_SECONDS,
        },
        { status: 429 },
      );
    }

    const token = randomBytes(32).toString("hex");
    const hashedToken = hashToken(token);

    await redis.set(verifiedKey, "false", { EX: TOKEN_TIME_SECONDS });
    await redis.set(`otp:token:${hashedToken}`, normalizedEmail, {
      EX: HASH_TOKEN_TIME_SECONDS,
    });
    const currentAttempts = await redis.incr(attemptsKey);
    if (currentAttempts === 1) {
      await redis.expire(attemptsKey, ATTEMPT_TIME_SECONDS);
    }

    const siteUrl =
      process.env.SITE_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://www.sscexamli.info";
    const verifyUrl = `${siteUrl}/signup/create-account/?token=${encodeURIComponent(token)}`;
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.EMAIL_PROVIDER}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from:
          process.env.RESEND_FROM_EMAIL ||
          "SSC ExamLife <onboarding@resend.dev>",
        to: [normalizedEmail],
        subject: "Verify your SSC ExamLife email",
        html: `<p>Click the link below to verify your email address.</p><p><a href="${verifyUrl}">Verify email</a></p>`,
      }),
    });

    if (!emailResponse.ok) {
      const error = await emailResponse.json().catch(() => ({}));
      console.error("Verification email error:", error);
      return NextResponse.json(
        { error: "Could not send verification email" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      verified: false,
      message: "Verification link sent",
    });
  } catch (error) {
    console.error("Verification email error:", error);
    return NextResponse.json(
      { error: "Could not send verification email" },
      { status: 500 },
    );
  }
}
