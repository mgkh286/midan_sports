import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/auth/sign-in");
  return session.user;
}

/**
 * Server-side role gate. This — not hiding a nav link — is the actual
 * access control; see docs/ARCHITECTURE.md §8.
 */
export async function requireRole(...allowed: string[]) {
  const user = await requireUser();
  if (!user.roles.some((r) => allowed.includes(r))) {
    redirect("/");
  }
  return user;
}
