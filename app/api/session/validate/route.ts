import { NEXT_AUTH } from "@/lib/auth";
import db from "@/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(NEXT_AUTH);
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ active: false }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { sessionId: true },
  });

  // `isSessionActive` was set in the NextAuth session callback by comparing
  // the session JWT ID with the current database ID.
  if (!user || !session.user.isSessionActive) {
    return NextResponse.json({ active: false }, { status: 401 });
  }

  return NextResponse.json({ active: true });
}
