import CredentialsProvider from "next-auth/providers/credentials";
import db from "@/lib/db";
import GoogleProvider from "next-auth/providers/google";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
export const NEXT_AUTH = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "email", type: "text", placeholder: "Email" },
        password: {
          label: "password",
          type: "password",
          placeholder: "password",
        },
      },

      async authorize(credentials: any) {
        const userEmail = credentials.email;
        const userPassword = credentials.password;

        const user = await db.user.findFirst({
          where: {
            email: userEmail,
            password: userPassword,
          },
        });

        if (!user) return null;

        return {
          id: user.id,
          email: user.email,
          name: `${user.first} ${user.last}`,
          role: user.role,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }: any) {
      // Use the signed NextAuth email claim to find the local database user.
      // This preserves both credential login and Google login, whose provider ID
      // can be different from the UUID stored in the User table.
      const email = user?.email || token.email;
      const fallbackUserId = user?.id || token.id;

      const dbUser = email
        ? await db.user.findUnique({
            where: { email },
            select: {
              id: true,
              role: true,
            },
          })
        : fallbackUserId
          ? await db.user.findUnique({
              where: { id: fallbackUserId },
              select: {
                id: true,
                role: true,
              },
            })
          : null;

      if (!dbUser) {
        // Do not preserve a paid claim if the local account no longer exists.
        token.isPaid = false;
        token.proExpiresAt = null;
        return token;
      }

      // ===== SINGLE-DEVICE LOGIN: CREATE / REPLACE ACTIVE SESSION =====
      // This runs only when the user has just logged in.
      // A new login replaces the old device's session ID in the database.
      if (user) {
        const sessionId = randomUUID();

        await db.user.update({
          where: { id: dbUser.id },
          data: { sessionId },
        });

        token.sessionId = sessionId;
      }
      // ===== END SINGLE-DEVICE LOGIN SECTION =====

      // Subscription is the source of truth for paid access, not the User table.
      const activeSubscription = await db.subscription.findFirst({
        where: {
          userId: dbUser.id,
          active: true,
          startsAt: { lte: new Date() },
          endsAt: { gt: new Date() },
        },
        orderBy: { endsAt: "desc" },
        select: { endsAt: true },
      });

      token.id = dbUser.id;
      token.role = dbUser.role;
      token.isPaid = Boolean(activeSubscription);
      token.proExpiresAt = activeSubscription?.endsAt.toISOString() ?? null;

      return token;
    },
    session: async ({ session, token }: any) => {
      // Expose database-derived identity, role and subscription status to the UI.
      if (session && session.user) {
        session.user.id = token.id;
        session.user.role = token.role || "USER";
        session.user.isPaid = Boolean(token.isPaid);
        session.user.proExpiresAt = token.proExpiresAt || null;

        // ===== SINGLE-DEVICE LOGIN: CHECK WHETHER THIS DEVICE IS ACTIVE =====
        let isSessionActive = false;

        // Check the database only when this JWT has both required IDs.
        if (token.id && token.sessionId) {
          const user = await db.user.findUnique({
            where: { id: token.id },
            select: { sessionId: true },
          });

          // This device is active when both session IDs are the same.
          isSessionActive = user?.sessionId === token.sessionId;
        }

        session.user.isSessionActive = isSessionActive;
        // ===== END SINGLE-DEVICE LOGIN CHECK =====
      }

      if (!process.env.NEXTAUTH_SECRET) {
        throw new Error("Missing NEXTAUTH_SECRET in environment variables");
      }

      session.accessToken = jwt.sign(
        {
          id: token.id,
          role: token.role,
          isPaid: Boolean(token.isPaid),
          proExpiresAt: token.proExpiresAt || null,
          sessionId: token.sessionId,
        },
        process.env.NEXTAUTH_SECRET
      );

      return session;
    },
    async signIn({ account, profile }: any) {
      if (account.provider === "google") {
        // Save or update user in your DB

        const existingUser = await db.user.findFirst({
          where: { email: profile.email },
        });
        if (!existingUser) {
          await db.user.create({
            data: {
              first: profile.given_name,
              last: profile.family_name,
              email: profile.email,

              // add other fields as needed
            },
          });
        }
      }

      return true;
    },
  },

  pages: {
    signIn: "/login",
  },
};
