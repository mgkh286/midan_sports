import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId } from "@/server/repositories/trainer-repository";
import { LogoMark } from "@/components/ui/logo-mark";

const navItems = [
  { href: "/trainer", label: "نظرة عامة" },
  { href: "/trainer/sessions", label: "جلساتي" },
  { href: "/trainer/reviews", label: "التقييمات" },
] as const;

export default async function TrainerLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  if (!trainer) redirect("/");

  return (
    <div className="min-h-screen bg-surface-muted">
      <header className="border-b border-border bg-navy-900 text-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/trainer" className="flex items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="font-arabic text-base font-bold">لوحة المدرب</span>
          </Link>
          <span className="text-sm text-white/70">{trainer.nameAr}</span>
        </div>
      </header>

      <div className="container-page grid grid-cols-1 gap-6 py-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-8 flex flex-col gap-1 rounded-xl border border-border bg-surface p-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-semibold text-charcoal-700 hover:bg-surface-muted hover:text-navy-900"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/account" className="rounded-md px-3 py-2 text-sm font-semibold text-charcoal-700/60 hover:bg-surface-muted">
              ← حسابي الشخصي
            </Link>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
