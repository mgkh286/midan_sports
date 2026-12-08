import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getBookingForUser } from "@/server/repositories/booking-repository";
import { formatPrice, formatSessionDate, formatSessionTime } from "@/lib/format";
import { CouponForm, PaymentForm } from "./checkout-forms";

export const metadata: Metadata = { title: "إتمام الحجز والدفع" };

export default async function CheckoutPage({ params }: { params: { bookingId: string } }) {
  const user = await requireUser();
  const booking = await getBookingForUser(params.bookingId, user.id);
  if (!booking) notFound();
  if (booking.status !== "pending_payment") redirect(`/account/bookings/${booking.id}`);

  const image = booking.activity.images[0];
  const discount = booking.couponUsage ? Number(booking.couponUsage.discountAmount) : 0;
  const subtotal = Number(booking.activity.priceAmount) * booking.participantsCount;

  return (
    <div className="min-h-screen bg-surface-muted py-10">
      <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]">
        <div>
          <h1 className="font-arabic text-2xl font-bold text-charcoal-900">إتمام الحجز والدفع</h1>
          <p className="mt-1 text-sm text-charcoal-700/70">رقم الحجز: {booking.bookingNumber}</p>

          <div className="mt-6 rounded-xl border border-border bg-surface p-6">
            <h2 className="mb-4 text-sm font-bold text-charcoal-900">كود الخصم</h2>
            <CouponForm bookingId={booking.id} />
          </div>

          <div className="mt-6 rounded-xl border border-border bg-surface p-6">
            <h2 className="mb-4 text-sm font-bold text-charcoal-900">بيانات الدفع</h2>
            <div className="mb-4 flex gap-2">
              {["Visa", "Mastercard", "Apple Pay"].map((m) => (
                <span key={m} className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-charcoal-700">
                  {m}
                </span>
              ))}
            </div>
            <PaymentForm bookingId={booking.id} />
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-border bg-surface p-6">
          <h2 className="mb-4 text-sm font-bold text-charcoal-900">ملخص الحجز</h2>
          <div className="flex gap-3">
            {image && (
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                <Image src={image.url} alt={image.altAr} fill className="object-cover" sizes="64px" />
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-charcoal-900">{booking.activity.titleAr}</p>
              <p className="text-xs text-charcoal-700/60">
                {formatSessionDate(booking.session.startAt)} · {formatSessionTime(booking.session.startAt)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 text-sm">
            <Row label="عدد المشاركين" value={String(booking.participantsCount)} />
            <Row label="السعر الفرعي" value={formatPrice(String(subtotal), false)} />
            {discount > 0 && (
              <Row label={`الخصم (${booking.couponUsage?.coupon.code})`} value={`- ${formatPrice(String(discount), false)}`} />
            )}
            <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-navy-900">
              <span>الإجمالي</span>
              <span className="font-mono">{formatPrice(booking.totalAmount.toString(), false)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-charcoal-700/80">
      <span>{label}</span>
      <span className="font-mono font-semibold text-charcoal-900">{value}</span>
    </div>
  );
}
