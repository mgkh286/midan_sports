import Link from "next/link";
import type { Metadata } from "next";
import {
  getDashboardKpis,
  getRevenueByDay,
  listRecentBookings,
  listUpcomingSessionsAdmin,
  listPopularSports,
} from "@/server/repositories/admin-repository";
import { Badge } from "@/components/ui/badge";
import { BarChart } from "@/components/admin/bar-chart";
import { bookingStatusLabels, bookingStatusTone } from "@/lib/booking-status";
import { formatPrice, formatSessionDate, formatSessionTime } from "@/lib/format";

export const metadata: Metadata = { title: "لوحة المعلومات" };

export default async function AdminDashboardPage() {
  const [kpis, revenue, recentBookings, upcoming, popularSports] = await Promise.all([
    getDashboardKpis(),
    getRevenueByDay(14),
    listRecentBookings(6),
    listUpcomingSessionsAdmin(6),
    listPopularSports(5),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">لوحة المعلومات</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi label="إيرادات هذا الشهر" value={formatPrice(String(kpis.revenueThisMonth), false)} />
        <Kpi label="إجمالي الحجوزات" value={String(kpis.totalBookings)} />
        <Kpi label="حجوزات اليوم" value={String(kpis.bookingsToday)} />
        <Kpi label="نسبة الإشغال" value={`${kpis.occupancyRate}%`} />
        <Kpi label="إجمالي المستخدمين" value={String(kpis.totalUsers)} />
        <Kpi label="مدربون نشطون" value={String(kpis.activeTrainers)} />
        <Kpi label="أنشطة منشورة" value={String(kpis.activeActivities)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">الإيرادات (آخر 14 يوماً)</h2>
          <BarChart data={revenue} />
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">الرياضات الأكثر نشاطاً</h2>
          <div className="flex flex-col gap-2">
            {popularSports.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-sm">
                <span className="text-charcoal-900">{s.nameAr}</span>
                <span className="font-mono text-charcoal-700/60">{s._count.activities}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-arabic text-lg font-bold text-charcoal-900">أحدث الحجوزات</h2>
            <Link href="/admin/bookings" className="text-sm font-semibold text-navy-900 hover:underline">
              عرض الكل
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-semibold text-charcoal-900">{b.activity.titleAr}</p>
                  <p className="text-xs text-charcoal-700/60">
                    {b.user.firstName} {b.user.lastName}
                  </p>
                </div>
                <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabels[b.status]}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">الأنشطة القادمة</h2>
          <div className="flex flex-col gap-2">
            {upcoming.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-semibold text-charcoal-900">{s.activity.titleAr}</p>
                  <p className="text-xs text-charcoal-700/60">
                    {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)}
                  </p>
                </div>
                <span className="text-xs text-charcoal-700/60">{s.trainer?.nameAr}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="font-mono text-xl font-bold tabular-nums text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-charcoal-700/60">{label}</p>
    </div>
  );
}
