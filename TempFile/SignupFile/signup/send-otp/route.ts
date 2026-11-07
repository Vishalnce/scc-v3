import { createHmac, randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";

const OTP_TTL_SECONDS = 10 * 60;
const MAX_ATTEMPTS = 3;
const BLOCK_DURATION_MS = 15 * 60 * 1000;

const otpKey = (email: string) => `otp:signup:${email}`;
const attemptsKey = (email: string) => `otp:attempts:${email}`;

function hashOtp(email: string, otp: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("Missing NEXTAUTH_SECRET");
  return createHmac("sha256", secret).update(`${email}:${otp}`).digest("hex");
}

export async function POST(req: NextRequest) {
  const { email, otp, action } = await req.json();
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail || !isAllowedEmail(normalizedEmail)) {
    return NextResponse.json(
      { error: "Use a supported email provider" },
      { status: 400 },
    );
  }

  if (
    !process.env.NEXTAUTH_SECRET ||
    !process.env.REDIS_URL ||
    !process.env.EMAIL_PROVIDER
  ) {
    return NextResponse.json(
      { error: "OTP service is not configured" },
      { status: 500 },
    );
  }

  if (action !== "send" && action !== "verify") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const redis = await getRedis();

  if (action == "send") {
    // 1. Check the database for a current block.
    const verification = await db.otpVerification.findUnique({
      where: { email: normalizedEmail },
    });

    if (verification?.blockedUntil && verification.blockedUntil > new Date()) {
      const retryAfter = Math.ceil(
        (verification.blockedUntil.getTime() - Date.now()) / 1000,
      );
      return NextResponse.json(
        { error: "Too many attempts. Please try again later.", retryAfter },
        { status: 429 },
      );
    }

    // Clear stale verification records once their block has expired.
    if (
      verification &&
      (!verification.blockedUntil || verification.blockedUntil <= new Date())
    ) {
      await db.otpVerification.delete({
        where: { email: normalizedEmail },
      });
    }

    // Check how many OTPs have already been sent in the current 10-minute window.
    const currentAttempts = Number(
      (await redis.get(attemptsKey(normalizedEmail))) || 0,
    );
    if (currentAttempts >= MAX_ATTEMPTS) {
      const blockedUntil = new Date(Date.now() + BLOCK_DURATION_MS);
      await db.otpVerification.upsert({
        where: { email: normalizedEmail },
        update: { attempts: currentAttempts, blockedUntil },
        create: {
          email: normalizedEmail,
          attempts: currentAttempts,
          blockedUntil,
        },
      });

      return NextResponse.json(
        {
          error: "Too many attempts. Please try again later.",
          retryAfter: BLOCK_DURATION_MS / 1000,
        },
        { status: 429 },
      );
    }

    // 4. Send the OTP email.
    const generatedOtp = randomInt(100000, 1000000).toString();
    const resend = await fetch("https://api.resend.com/emails", {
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
        subject: "Verify your email",
        html: `<p>Your verification code is <strong>${generatedOtp}</strong>. It expires in 10 minutes.</p>`,
      }),
    });

    if (!resend.ok)
      return NextResponse.json(
        { error: "Could not send verification code" },
        { status: 502 },
      );

    // 5. Store the OTP and attempts in Redis for 10 minutes.
    await redis.set(
      otpKey(normalizedEmail),
      hashOtp(normalizedEmail, generatedOtp),
      {
        EX: OTP_TTL_SECONDS,
      },
    );

    // INCR creates the key when it does not exist. Set its expiry only when
    // the first attempt in the window is recorded.
    const attempts = await redis.incr(attemptsKey(normalizedEmail));
    if (attempts === 1) {
      await redis.expire(attemptsKey(normalizedEmail), OTP_TTL_SECONDS);
    }

    return NextResponse.json({ success: true });
  }

  if (action === "verify") {
    const verification = await db.otpVerification.findUnique({
      where: { email: normalizedEmail },
    });
    if (verification?.blockedUntil && verification.blockedUntil > new Date()) {
      const retryAfter = Math.ceil(
        (verification.blockedUntil.getTime() - Date.now()) / 1000,
      );
      return NextResponse.json(
        { error: "Too many attempts. Please try again later.", retryAfter },
        { status: 429 },
      );
    }

    if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: "Enter a valid 6-digit verification code" },
        { status: 400 },
      );
    }

    const storedOtpHash = await redis.get(otpKey(normalizedEmail));
    const submittedOtpHash = hashOtp(normalizedEmail, otp);
    const isValidOtp = storedOtpHash === submittedOtpHash;

    if (!isValidOtp) {
      const verificationAttempts = await redis.incr(
        attemptsKey(normalizedEmail),
      );
      if (verificationAttempts === 1) {
        await redis.expire(attemptsKey(normalizedEmail), OTP_TTL_SECONDS);
      }

      if (verificationAttempts >= MAX_ATTEMPTS) {
        const blockedUntil = new Date(Date.now() + BLOCK_DURATION_MS);
        await db.otpVerification.upsert({
          where: { email: normalizedEmail },
          update: { attempts: verificationAttempts, blockedUntil },
          create: {
            email: normalizedEmail,
            attempts: verificationAttempts,
            blockedUntil,
          },
        });
        return NextResponse.json(
          {
            error: "Too many attempts. Please try again later.",
            retryAfter: BLOCK_DURATION_MS / 1000,
          },
          { status: 429 },
        );
      }

      return NextResponse.json(
        { error: "Invalid or expired verification code" },
        { status: 400 },
      );
    }

    await redis.set(`otp:verified:${normalizedEmail}`, "true", {
      EX: OTP_TTL_SECONDS,
    });
    await redis.del(otpKey(normalizedEmail));
    await redis.del(attemptsKey(normalizedEmail));

    return NextResponse.json({ success: true });
  }
}
