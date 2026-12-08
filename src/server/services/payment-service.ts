import { randomUUID } from "crypto";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/server/services/payment";
import { generateInvoiceForBooking } from "@/server/services/invoice-service";

export class PaymentDeclinedError extends Error {}

/**
 * Processes a checkout payment. Booking confirmation is never inferred
 * from the client redirecting back "successfully" — it happens here,
 * server-side, after the provider confirms the charge (see
 * docs/ARCHITECTURE.md §4/§16). Re-invoking this for an already-paid
 * booking is a no-op instead of a duplicate charge.
 */
export async function processBookingPayment(input: { bookingId: string; userId: string; cardNumber: string }) {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: input.bookingId } });
  if (booking.userId !== input.userId) throw new Error("غير مصرح لك بالدفع لهذا الحجز");

  const alreadyPaid = await prisma.payment.findFirst({ where: { bookingId: booking.id, status: "paid" } });
  if (alreadyPaid) return { booking, alreadyPaid: true };

  const provider = getPaymentProvider();
  const idempotencyKey = `booking_${booking.id}_${randomUUID()}`;

  const result = await provider.charge({
    amount: Number(booking.totalAmount),
    currency: booking.currency,
    method: input.cardNumber.replace(/\s/g, ""),
    idempotencyKey,
  });

  if (!result.success) {
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        userId: input.userId,
        provider: provider.name,
        providerRef: result.providerRef,
        amount: booking.totalAmount,
        currency: booking.currency,
        status: "failed",
        idempotencyKey,
        rawPayload: result.rawPayload as Prisma.InputJsonValue,
      },
    });
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: "payment_failed",
        titleAr: "فشلت عملية الدفع",
        titleEn: "Payment failed",
        bodyAr: result.failureReason ?? "تعذر إتمام الدفع. حاول مرة أخرى.",
        bodyEn: "We could not process your payment. Please try again.",
        channel: "in_app",
      },
    });
    throw new PaymentDeclinedError(result.failureReason ?? "تعذر إتمام الدفع");
  }

  const confirmed = await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        bookingId: booking.id,
        userId: input.userId,
        provider: provider.name,
        providerRef: result.providerRef,
        amount: booking.totalAmount,
        currency: booking.currency,
        status: "paid",
        idempotencyKey,
        rawPayload: result.rawPayload as Prisma.InputJsonValue,
      },
    });

    const updatedBooking = await tx.booking.update({ where: { id: booking.id }, data: { status: "confirmed" } });
    const invoice = await generateInvoiceForBooking(booking.id, tx);

    await tx.notification.create({
      data: {
        userId: input.userId,
        type: "payment_successful",
        titleAr: "تم الدفع بنجاح",
        titleEn: "Payment successful",
        bodyAr: `تم تأكيد حجزك وإصدار الفاتورة رقم ${invoice.invoiceNumber}.`,
        bodyEn: `Your booking is confirmed. Invoice #${invoice.invoiceNumber}.`,
        channel: "in_app",
      },
    });

    return { booking: updatedBooking, invoice };
  });

  return { ...confirmed, alreadyPaid: false };
}
