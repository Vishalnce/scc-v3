import { createHash } from "crypto";
import db from "@/lib/db";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

const RESET_SESSION_COOKIE = "forgot-password-verification";

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function clearResetSession(response: NextResponse) {
  response.cookies.delete(RESET_SESSION_COOKIE);
  return response;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      password?: unknown;
      confirmPassword?: unknown;
    };
    const password = typeof body.password === "string" ? body.password : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (!password || !confirmPassword) {
      return NextResponse.json(
        { error: "Password and confirmation are required" },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    }

    const resetSession = req.cookies.get(RESET_SESSION_COOKIE)?.value;
    if (!resetSession) {
      return NextResponse.json(
        { error: "Verify your password reset link first" },
        { status: 401 },
      );
    }

    const redis = await getRedis();
    const sessionKey = `forgot:session:${hashValue(resetSession)}`;
    const email = await redis.get(sessionKey);

    if (!email || !isAllowedEmail(email)) {
      return clearResetSession(
        NextResponse.json(
          { error: "Your password reset session is invalid or has expired" },
          { status: 401 },
        ),
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const verified = await redis.get(`forgot:verified:${normalizedEmail}`);
    if (verified !== "true") {
      return clearResetSession(
        NextResponse.json(
          { error: "Verify your password reset link first" },
          { status: 401 },
        ),
      );
    }

    // Consume the session immediately before changing the password. getDel
    // prevents two concurrent requests from reusing the same reset session.
    const consumedEmail = await redis.getDel(sessionKey);
    if (consumedEmail !== email) {
      return clearResetSession(
        NextResponse.json(
          { error: "Your password reset session has already been used" },
          { status: 401 },
        ),
      );
    }

    await db.user.update({
      where: { email: normalizedEmail },
      data: { password },
    });

    await redis.del([
      `forgot:verified:${normalizedEmail}`,
      `forgot:email-sent:${normalizedEmail}`,
      `forgot:attempts:${normalizedEmail}`,
    ]);

    return clearResetSession(
      NextResponse.json({ success: true, message: "Password updated successfully" }),
    );
  } catch (error) {
    console.error("Forgot-password update error:", error);
    return NextResponse.json(
      { error: "Could not update the password" },
      { status: 500 },
    );
  }
}
