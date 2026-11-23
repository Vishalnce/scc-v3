import db from "@/lib/db";
import { isAllowedEmail } from "@/lib/email";
import { getRedis } from "@/lib/redis";
import { NextRequest, NextResponse } from "next/server";



export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      first?: unknown;
      last?: unknown;
      email?: unknown;
      password?: unknown;
      confirmPassword?: unknown;
    };
    const first = typeof body.first === "string" ? body.first.trim() : "";
    const last = typeof body.last === "string" ? body.last.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const confirmPassword =
      typeof body.confirmPassword === "string" ? body.confirmPassword : "";

    if (!isAllowedEmail(email)) {
      return NextResponse.json(
        { error: "Use a supported email provider" },
        { status: 400 },
      );
    }

    if (!first || !last || !password || !confirmPassword) {
      return NextResponse.json(
        { error: "First name, last name, password, and confirmation are required" },
        { status: 400 },
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 },
      );
    }

    const redis = await getRedis();
    const verified = await redis.get(`otp:verified:${email}`);
    if (verified !== "true") {
      return NextResponse.json(
        { error: "Verify your email before signing up" },
        { status: 400 },
      );
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 },
      );
    }

    await db.user.create({
      // Never spread request data here. This prevents clients from setting
      // fields such as role that are not part of the signup form.
      data: { first, last, email, password },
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
