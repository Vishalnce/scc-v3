import { createHash } from "crypto";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { token?: unknown };
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json(
        { verified: false, error: "Verification token is required" },
        { status: 400 },
      );
    }

    const redis = await getRedis();
    const email = await redis.getDel(`otp:token:${hashToken(token)}`);

    // The token is single-use. getDel prevents it from being verified twice.
    if (!email || !isAllowedEmail(email)) {
      return NextResponse.json(
        { verified: false, error: "Verification link is invalid or has expired" },
        { status: 400 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    await redis.set(`otp:verified:${normalizedEmail}`, "true", { EX: 10 * 60 });
    await redis.del(`otp:attempts:${normalizedEmail}`);

    return NextResponse.json({ verified: true, email: normalizedEmail });
  } catch (error) {
    console.error("Signup token verification error:", error);
    return NextResponse.json(
      { verified: false, error: "Could not verify the email link" },
      { status: 500 },
    );
  }
}
