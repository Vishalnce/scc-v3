import { createHash, randomBytes } from "crypto";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

const VERIFICATION_TIME_SECONDS = 10 * 60;
const RESET_SESSION_COOKIE = "forgot-password-verification";

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { token?: unknown };
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json(
        { error: "Verification token is required" },
        { status: 400 },
      );
    }

    const redis = await getRedis();
    const email = await redis.getDel(`forgot:token:${hashValue(token)}`);

    // getDel makes this link single-use: a second request cannot validate it.
    if (!email || !isAllowedEmail(email)) {
      return NextResponse.json(
        { error: "Verification link is invalid or has expired" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const resetSession = randomBytes(32).toString("hex");

    await redis.set(
      `forgot:session:${hashValue(resetSession)}`,
      normalizedEmail,
      { EX: VERIFICATION_TIME_SECONDS },
    );
    await redis.set(`forgot:verified:${normalizedEmail}`, "true", {
      EX: VERIFICATION_TIME_SECONDS,
    });
    await redis.del(`forgot:attempts:${normalizedEmail}`);

    const response = NextResponse.json({
      success: true,
      message: "Email verified. You can now choose a new password.",
    });
    response.cookies.set(RESET_SESSION_COOKIE, resetSession, {
      httpOnly: true,
      maxAge: VERIFICATION_TIME_SECONDS,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Forgot-password token verification error:", error);
    return NextResponse.json(
      { error: "Could not verify the password reset link" },
      { status: 500 },
    );
  }
}
