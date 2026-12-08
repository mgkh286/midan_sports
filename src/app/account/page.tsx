import Link from "next/link";
import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listBookingsForUser } from "@/server/repositories/booking-repository";
import { formatSessionDate } from "@/lib/format";

export const metadata: Metadata = { title: "حسابي" };

export default async function AccountOverviewPage() {
  const user = await requireUser();
  const bookings = await listBookingsForUser(user.id);
  const upcoming = bookings.filter((b) => ["confirmed", "pending_payment"].includes(b.status)).slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">نظرة عامة</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">إدارة حجوزاتك وأنشطتك الرياضية في ميدان.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="إجمالي الحجوزات" value={bookings.length} />
        <StatCard label="حجوزات قادمة" value={bookings.filter((b) => b.status === "confirmed").length} />
        <StatCard label="بانتظار الدفع" value={bookings.filter((b) => b.status === "pending_payment").length} />
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-arabic text-lg font-bold text-charcoal-900">أقرب حجوزاتك</h2>
          <Link href="/account/bookings" className="text-sm font-semibold text-navy-900 hover:underline">
            عرض الكل
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-charcoal-700/60">لا توجد حجوزات قادمة بعد.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {upcoming.map((b) => (
              <Link
                key={b.id}
                href={`/account/bookings/${b.id}`}
                className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-surface-muted"
              >
                <span className="font-semibold text-charcoal-900">{b.activity.titleAr}</span>
                <span className="text-charcoal-700/60">{formatSessionDate(b.session.startAt)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 text-center">
      <p className="font-mono text-2xl font-bold text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-charcoal-700/60">{label}</p>
    </div>
  );
}
