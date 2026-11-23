import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const secret = process.env.NEXTAUTH_SECRET!;

function redirectToLogin(request: NextRequest) {
  return NextResponse.redirect(
    new URL("/login?reason=session_expired", request.url),
  );
}

// Runs only for visitors who already have a NextAuth JWT.
async function sessionMiddleware(request: NextRequest, token: any) {
  // Public visitors are allowed to continue without logging in.
  if (!token) {
    return null;
  }

  // A valid logged-in JWT must include the user ID and session ID.
  if (typeof token.id !== "string" || typeof token.sessionId !== "string") {
    return redirectToLogin(request);
  }

  try {
    // Prisma cannot run in Next.js Edge middleware. This Node.js API route
    // compares the JWT session ID with User.sessionId in PostgreSQL.
    const response = await fetch(new URL("/api/session/validate", request.url), {
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return redirectToLogin(request);
    }
  } catch {
    return redirectToLogin(request);
  }

  return null;
}

function adminMiddleware(request: NextRequest, token: any) {
  if (!token || token.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // These paths must bypass session validation to prevent login/validation loops.
  const shouldSkipMiddleware =
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/session/validate") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname.includes(".");

  if (shouldSkipMiddleware) {
    return NextResponse.next();
  }

  const token = await getToken({ req: request, secret });

  const sessionResponse = await sessionMiddleware(request, token);
  if (sessionResponse) {
    return sessionResponse;
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdminPath) {
    const adminResponse = adminMiddleware(request, token);
    if (adminResponse) {
      return adminResponse;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
