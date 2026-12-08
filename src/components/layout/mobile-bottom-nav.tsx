"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const items = [
  { href: "/", label: "الرئيسية" },
  { href: "/activities", label: "استكشف" },
  { href: "/account/bookings", label: "حجوزاتي" },
  { href: "/account/notifications", label: "الإشعارات" },
  { href: "/account", label: "حسابي" },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-border bg-surface/95 backdrop-blur lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium",
              active ? "text-navy-900" : "text-charcoal-700/50",
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", active ? "bg-lime-500" : "bg-transparent")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
