import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listBookingsForUser } from "@/server/repositories/booking-repository";
import { Badge } from "@/components/ui/badge";
import { bookingStatusLabels, bookingStatusTone } from "@/lib/booking-status";
import { formatPrice, formatSessionDate, formatSessionTime } from "@/lib/format";

export const metadata: Metadata = { title: "حجوزاتي" };

export default async function BookingsPage() {
  const user = await requireUser();
  const bookings = await listBookingsForUser(user.id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">حجوزاتي</h1>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-12 text-center">
          <p className="font-semibold text-charcoal-900">لا توجد حجوزات بعد</p>
          <Link href="/activities" className="mt-2 inline-block text-sm font-semibold text-navy-900 hover:underline">
            استكشف الأنشطة الآن
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {bookings.map((b) => {
            const image = b.activity.images[0];
            return (
              <Link
                key={b.id}
                href={`/account/bookings/${b.id}`}
                className="flex gap-4 rounded-xl border border-border bg-surface p-4 shadow-soft hover:shadow-raised"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                  {image && <Image src={image.url} alt={image.altAr} fill className="object-cover" sizes="80px" />}
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-arabic text-sm font-bold text-charcoal-900">{b.activity.titleAr}</h3>
                    <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabels[b.status]}</Badge>
                  </div>
                  <p className="text-xs text-charcoal-700/60">
                    {formatSessionDate(b.session.startAt)} · {formatSessionTime(b.session.startAt)}
                  </p>
                  <p className="text-xs text-charcoal-700/60">رقم الحجز: {b.bookingNumber}</p>
                  <p className="mt-auto text-sm font-bold text-navy-900">
                    {formatPrice(b.totalAmount.toString(), Number(b.totalAmount) === 0)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
