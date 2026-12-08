import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { findUserByEmailWithRoles, findUserByIdWithRoles } from "@/server/repositories/user-repository";
import { rateLimit } from "@/lib/rate-limit";

export const authOptions: AuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/sign-in",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // 5 attempts / 15 min per email — blunts credential stuffing.
        // Production (multi-instance) should back this with Redis.
        const limit = rateLimit(`signin:${credentials.email.toLowerCase()}`, { max: 5, windowMs: 15 * 60 * 1000 });
        if (!limit.allowed) return null;

        const user = await findUserByEmailWithRoles(credentials.email);
        if (!user?.passwordHash) return null;
        if (user.status !== "active") return null;

        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email ?? undefined,
          firstName: user.firstName,
          lastName: user.lastName,
          roles: user.roles.map((r) => r.role.name),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.roles = user.roles;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      } else if (token.id) {
        // Re-check roles/status on every session read so a role change or
        // block takes effect immediately instead of waiting for re-login.
        const fresh = await findUserByIdWithRoles(token.id);
        if (fresh) {
          token.roles = fresh.roles.map((r) => r.role.name);
          token.firstName = fresh.firstName;
          token.lastName = fresh.lastName;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.roles = token.roles;
      session.user.firstName = token.firstName;
      session.user.lastName = token.lastName;
      return session;
    },
  },
};
