import Link from "next/link";
import { LogoMark } from "@/components/ui/logo-mark";
import { LinkButton } from "@/components/ui/button";
import { getCurrentSession } from "@/lib/session";
import { UserMenu } from "./user-menu";

const navLinks = [
  { href: "/", label: "الرئيسية" },
  { href: "/activities", label: "الأنشطة" },
  { href: "/sports", label: "الرياضات" },
  { href: "/trainers", label: "المدربون" },
  { href: "/branches", label: "الفروع" },
  { href: "/about", label: "من نحن" },
  { href: "/contact", label: "تواصل معنا" },
] as const;

export async function Header() {
  const session = await getCurrentSession();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <LogoMark className="h-8 w-8" />
          <span className="font-arabic text-lg font-bold text-navy-900">ميدان</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-charcoal-700 transition-colors hover:text-navy-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/activities"
            aria-label="بحث"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal-700 hover:bg-surface-muted sm:flex"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>

          {session?.user ? (
            <UserMenu user={session.user} />
          ) : (
            <>
              <LinkButton href="/auth/sign-in" variant="ghost" size="sm" className="hidden sm:inline-flex">
                تسجيل الدخول
              </LinkButton>
              <LinkButton href="/activities" size="sm">
                استكشف الأنشطة
              </LinkButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
