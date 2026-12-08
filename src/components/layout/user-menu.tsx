"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

export function UserMenu({
  user,
}: {
  user: { firstName: string; lastName: string; roles: string[] };
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const dashboardLink = user.roles.some((r) => ["super_admin", "admin", "manager", "finance", "receptionist"].includes(r))
    ? { href: "/admin", label: "لوحة التحكم" }
    : user.roles.includes("trainer")
      ? { href: "/trainer", label: "لوحة المدرب" }
      : null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-2 pe-3 text-sm font-semibold text-charcoal-900 hover:bg-surface-muted"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
          {user.firstName?.[0]}
        </span>
        <span className="hidden sm:inline">{user.firstName}</span>
      </button>

      {open && (
        <div className="absolute end-0 top-12 w-56 rounded-lg border border-border bg-surface py-2 shadow-raised">
          {dashboardLink && (
            <Link href={dashboardLink.href} className="block px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-surface-muted">
              {dashboardLink.label}
            </Link>
          )}
          <Link href="/account" className="block px-4 py-2 text-sm hover:bg-surface-muted">
            حسابي
          </Link>
          <Link href="/account/bookings" className="block px-4 py-2 text-sm hover:bg-surface-muted">
            حجوزاتي
          </Link>
          <Link href="/account/notifications" className="block px-4 py-2 text-sm hover:bg-surface-muted">
            الإشعارات
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="block w-full px-4 py-2 text-start text-sm font-semibold text-error hover:bg-error/5"
          >
            تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}
