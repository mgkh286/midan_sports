import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getBookingForUser } from "@/server/repositories/booking-repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bookingStatusLabels, bookingStatusTone } from "@/lib/booking-status";
import { formatPrice, formatSessionDate, formatSessionTime } from "@/lib/format";
import { cancelBookingAction } from "./actions";
import { ReviewForm } from "./review-form";

export const metadata: Metadata = { title: "تفاصيل الحجز" };

export default async function BookingDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { justBooked?: string };
}) {
  const user = await requireUser();
  const booking = await getBookingForUser(params.id, user.id);
  if (!booking) notFound();

  const qrDataUrl = await QRCode.toDataURL(`MIDAN-BOOKING:${booking.qrToken}`, { margin: 1, width: 220 });
  const canCancel = ["confirmed", "pending_payment"].includes(booking.status);
  const image = booking.activity.images[0];

  return (
    <div className="flex flex-col gap-6">
      <Link href="/account/bookings" className="text-sm font-semibold text-charcoal-700/70 hover:text-navy-900">
        ← رجوع لحجوزاتي
      </Link>

      {searchParams.justBooked === "1" && (
        <p className="rounded-md bg-success/10 px-4 py-3 text-sm font-semibold text-success">
          تم تأكيد حجزك بنجاح! رقم الحجز: {booking.bookingNumber}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-4">
              {image && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                  <Image src={image.url} alt={image.altAr} fill className="object-cover" sizes="64px" />
                </div>
              )}
              <div>
                <h1 className="font-arabic text-lg font-bold text-charcoal-900">{booking.activity.titleAr}</h1>
                <p className="text-xs text-charcoal-700/60">رقم الحجز: {booking.bookingNumber}</p>
              </div>
            </div>
            <Badge tone={bookingStatusTone[booking.status]}>{bookingStatusLabels[booking.status]}</Badge>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <DetailRow label="التاريخ" value={formatSessionDate(booking.session.startAt)} />
            <DetailRow label="الوقت" value={formatSessionTime(booking.session.startAt)} />
            <DetailRow label="الموقع" value={booking.activity.branch?.nameAr ?? "-"} />
            <DetailRow label="المدرب" value={booking.activity.trainer?.nameAr ?? "-"} />
            <DetailRow label="عدد المشاركين" value={String(booking.participantsCount)} />
            <DetailRow label="الإجمالي" value={formatPrice(booking.totalAmount.toString(), Number(booking.totalAmount) === 0)} />
          </div>

          {booking.participants.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-bold text-charcoal-900">المشاركون</h2>
              <div className="flex flex-col gap-2">
                {booking.participants.map((p) => (
                  <div key={p.id} className="rounded-lg border border-border p-3 text-sm">
                    {p.fullName} {p.age ? `· ${p.age} سنة` : ""}
                  </div>
                ))}
              </div>
            </div>
          )}

          {booking.invoice && (
            <div className="mt-6 rounded-lg border border-border bg-surface-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-charcoal-900">الفاتورة #{booking.invoice.invoiceNumber}</span>
                <Link href={`/account/invoices/${booking.invoice.id}`} className="text-sm font-semibold text-navy-900 hover:underline">
                  عرض الفاتورة
                </Link>
              </div>
            </div>
          )}

          {booking.status === "pending_payment" && (
            <div className="mt-6">
              <Link href={`/checkout/${booking.id}`} className="inline-block">
                <Button>إتمام الدفع</Button>
              </Link>
            </div>
          )}

          {booking.status === "completed" && (
            <div className="mt-6 border-t border-border pt-4">
              <h2 className="mb-2 text-sm font-bold text-charcoal-900">قيّم هذا النشاط</h2>
              {booking.reviews.length > 0 ? (
                <p className="text-sm text-charcoal-700/60">شكراً لك، لقد قيّمت هذا النشاط بالفعل.</p>
              ) : (
                <ReviewForm bookingId={booking.id} />
              )}
            </div>
          )}

          {canCancel && (
            <form action={cancelBookingAction} className="mt-6 border-t border-border pt-4">
              <input type="hidden" name="bookingId" value={booking.id} />
              <Button type="submit" variant="danger" size="sm">
                إلغاء الحجز
              </Button>
            </form>
          )}
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-6 text-center">
          <h2 className="text-sm font-bold text-charcoal-900">رمز الحضور</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="رمز QR للحجز" width={220} height={220} className="rounded-lg" />
          <p className="text-xs text-charcoal-700/60">أظهر هذا الرمز عند وصولك لتسجيل حضورك</p>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-charcoal-700/60">{label}</p>
      <p className="mt-0.5 font-semibold text-charcoal-900">{value}</p>
    </div>
  );
}
