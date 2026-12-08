import Link from "next/link";
import { requireRole } from "@/lib/session";
import { LogoMark } from "@/components/ui/logo-mark";

const ADMIN_ROLES = ["super_admin", "admin", "manager", "finance", "receptionist"];

const navItems = [
  { href: "/admin", label: "لوحة المعلومات" },
  { href: "/admin/activities", label: "الأنشطة" },
  { href: "/admin/bookings", label: "الحجوزات" },
  { href: "/admin/users", label: "المستخدمون" },
  { href: "/admin/reports", label: "التقارير" },
  { href: "/admin/settings", label: "الإعدادات" },
  { href: "/admin/audit-logs", label: "سجل العمليات" },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(...ADMIN_ROLES);

  return (
    <div className="min-h-screen bg-surface-muted">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr]">
        <aside className="border-e border-border bg-navy-900 text-white lg:min-h-screen">
          <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
            <LogoMark className="h-7 w-7" />
            <span className="font-arabic text-base font-bold">إدارة ميدان</span>
          </div>
          <nav className="flex flex-col gap-1 p-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto border-t border-white/10 p-4 text-xs text-white/50">
            {user.firstName} {user.lastName}
          </div>
        </aside>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
