import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { NEXT_AUTH } from "@/lib/auth";
import db from "@/lib/db";

type SubscriptionAccess =
  | {
      ok: true;
      userId: string;
      subscription: {
        id: string;
        planCode: string;
        startsAt: Date;
        endsAt: Date;
      };
    }
  | {
      ok: false;
      response: NextResponse;
    };

/**
 * Use at the beginning of a protected API route.
 * It verifies the signed NextAuth session and checks the database for a
 * currently active subscription. Do not rely on client-side paid status.
 */
export async function requireActiveSubscription(): Promise<SubscriptionAccess> {
  const session = await getServerSession(NEXT_AUTH);
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 },
      ),
    };
  }

  if (!session.user.isSessionActive) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Your session is no longer active. Please log in again." },
        { status: 401 },
      ),
    };
  }

  const now = new Date();
  const subscription = await db.subscription.findFirst({
    where: {
      userId,
      active: true,
      startsAt: { lte: now },
      endsAt: { gt: now },
    },
    orderBy: { endsAt: "desc" },
    select: {
      id: true,
      planCode: true,
      startsAt: true,
      endsAt: true,
    },
  });

  if (!subscription) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "An active subscription is required for this content." },
        { status: 403 },
      ),
    };
  }

  return { ok: true, userId, subscription };
}
