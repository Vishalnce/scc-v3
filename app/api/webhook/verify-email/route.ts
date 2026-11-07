import { createHash } from "crypto";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getEmail(tokenValue: string) {
  // The token key may store the email directly or as { email: "..." }.
  // Supporting both keeps this route compatible with either token creator.
  let email = tokenValue;

  try {
    const parsed = JSON.parse(tokenValue) as { email?: unknown };
    if (typeof parsed.email === "string") email = parsed.email;
  } catch {
    // A plain email is the expected non-JSON value.
  }

  const normalizedEmail = email.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ? normalizedEmail
    : null;
}

async function verifyToken(token: string | null) {
  if (!token) {
    return NextResponse.json({ error: "Verification token is required" }, { status: 400 });
  }

  const redis = await getRedis();
  const tokenKey = `otp:token:${hashToken(token)}`;

  // getDel makes the verification token single-use: a second request cannot
  // validate the same token after the first one has succeeded.
  const tokenValue = await redis.getDel(tokenKey);
  if (!tokenValue) {
    return NextResponse.json(
      { error: "Verification token is invalid or has expired" },
      { status: 400 },
    );
  }

  const email = getEmail(tokenValue);
  if (!email) {
    return NextResponse.json({ error: "Verification token is invalid" }, { status: 400 });
  }

  await redis.set(`otp:verified:${email}`, "true", { EX: 2 * 60 });
  await redis.del(`otp:attempts:${email}`);

  return NextResponse.json({ success: true, message: "Email verified successfully" });
}

// The user opens the verification URL from their email:
// /api/webhook/verify-email?token=<raw-token>
export async function GET(req: NextRequest) {
  try {
    return await verifyToken(req.nextUrl.searchParams.get("token"));
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
