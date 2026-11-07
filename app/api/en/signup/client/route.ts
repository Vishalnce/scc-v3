import db from "@/lib/db";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const email =
      req.nextUrl.searchParams.get("email")?.trim().toLowerCase() || "";

    if (!isAllowedEmail(email)) {
      return NextResponse.json({ verified: false });
    }

    const redis = await getRedis();
    const verified = await redis.get(`otp:verified:${email}`);

    return NextResponse.json({ verified: verified === "true" });
  } catch (error) {
    console.error("Email verification status error:", error);
    return NextResponse.json({ verified: false }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { otp: _otp, confirmPassword, ...body } = await req.json();

    if (!isAllowedEmail(body.email || "")) {
      return NextResponse.json(
        { error: "Use a supported email provider" },
        { status: 400 },
      );
    }

    if (body.password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 },
      );
    }

    const email = body.email.trim().toLowerCase();
    const redis = await getRedis();
    const verified = await redis.get(`otp:verified:${email}`);
    if (verified !== "true")
      return NextResponse.json(
        { error: "Verify your email before signing up" },
        { status: 400 },
      );

    const existingUser = await db.user.findUnique({
      where: { email: body.email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 },
      );
    }

    await db.user.create({
      data: { ...body, email },
    });

    await redis.del(`otp:verified:${email}`);

    const response = NextResponse.json(
      { success: true, message: "Signup successful" },
      { status: 200 },
    );
    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Create failed" }, { status: 500 });
  }
}
