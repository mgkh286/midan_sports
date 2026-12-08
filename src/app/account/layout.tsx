import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LogoMark } from "@/components/ui/logo-mark";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

const navItems = [
  { href: "/account", label: "نظرة عامة" },
  { href: "/account/bookings", label: "حجوزاتي" },
  { href: "/account/dependents", label: "أبنائي" },
  { href: "/account/reviews", label: "تقييماتي" },
  { href: "/account/notifications", label: "الإشعارات" },
  { href: "/account/profile", label: "الملف الشخصي" },
] as const;

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-surface-muted pb-20 lg:pb-0">
      <header className="border-b border-border bg-surface">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="font-arabic text-base font-bold text-navy-900">ميدان</span>
          </Link>
          <span className="text-sm font-semibold text-charcoal-700">
            مرحباً، {user.firstName}
          </span>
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
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
      <MobileBottomNav />
    </div>
  );
}
