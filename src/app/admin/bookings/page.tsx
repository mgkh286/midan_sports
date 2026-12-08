import type { Metadata } from "next";
import { listBookingsAdmin } from "@/server/repositories/admin-repository";
import { Badge } from "@/components/ui/badge";
import { bookingStatusLabels, bookingStatusTone } from "@/lib/booking-status";
import { formatPrice, formatSessionDate } from "@/lib/format";

export const metadata: Metadata = { title: "إدارة الحجوزات" };

export default async function AdminBookingsPage({ searchParams }: { searchParams: { status?: string } }) {
  const bookings = await listBookingsAdmin(searchParams);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">إدارة الحجوزات</h1>

      <form method="GET" className="flex gap-3">
        <select name="status" defaultValue={searchParams.status ?? ""} className="h-10 rounded-md border border-border px-3 text-sm">
          <option value="">كل الحالات</option>
          {Object.entries(bookingStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit" className="h-10 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white">
          تصفية
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs text-charcoal-700/60">
              <th className="p-3 text-start font-normal">رقم الحجز</th>
              <th className="p-3 text-start font-normal">النشاط</th>
              <th className="p-3 text-start font-normal">العميل</th>
              <th className="p-3 text-start font-normal">التاريخ</th>
              <th className="p-3 text-start font-normal">المبلغ</th>
              <th className="p-3 text-start font-normal">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-border/60 hover:bg-surface-muted">
                <td className="p-3 font-mono text-xs text-charcoal-700">{b.bookingNumber}</td>
                <td className="p-3 font-semibold text-charcoal-900">{b.activity.titleAr}</td>
                <td className="p-3 text-charcoal-700/70">
                  {b.user.firstName} {b.user.lastName}
                </td>
                <td className="p-3 text-charcoal-700/70">{formatSessionDate(b.session.startAt)}</td>
                <td className="p-3 font-mono text-charcoal-900">{formatPrice(b.totalAmount.toString(), Number(b.totalAmount) === 0)}</td>
                <td className="p-3">
                  <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabels[b.status]}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
