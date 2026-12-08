import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import type { Prisma } from "@prisma/client";

function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 899999);
  return `INV-${year}-${rand}`;
}

export async function generateInvoiceForBooking(bookingId: string, tx: Prisma.TransactionClient = prisma) {
  const booking = await tx.booking.findUniqueOrThrow({
    where: { id: bookingId },
    include: { activity: true, couponUsage: true },
  });

  const settings = await getSettings();
  const discount = booking.couponUsage ? Number(booking.couponUsage.discountAmount) : 0;
  const subtotal = Number(booking.totalAmount) + discount;
  const taxEnabled = Boolean((settings.tax as { enabled?: boolean })?.enabled);
  const taxRate = taxEnabled ? Number((settings.tax as { rate?: number })?.rate ?? 0) : 0;
  const taxLabel = taxEnabled ? ((settings.tax as { label?: string })?.label ?? "الضريبة") : null;
  const taxAmount = taxEnabled ? ((subtotal - discount) * taxRate) / 100 : 0;
  const total = subtotal - discount + taxAmount;

  return tx.invoice.create({
    data: {
      invoiceNumber: generateInvoiceNumber(),
      bookingId: booking.id,
      userId: booking.userId,
      subtotal,
      discount,
      taxLabel,
      taxAmount,
      total,
      currency: booking.currency,
      paymentMethod: "card",
      paymentStatus: "paid",
      items: {
        create: [
          {
            description: booking.activity.titleAr,
            quantity: booking.participantsCount,
            unitPrice: Number(booking.activity.priceAmount),
            total: subtotal,
          },
        ],
      },
    },
    include: { items: true },
  });
}
