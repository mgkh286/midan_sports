import { prisma } from "@/lib/prisma";

export function getInvoiceForUser(invoiceId: string, userId: string) {
  return prisma.invoice.findFirst({
    where: { id: invoiceId, userId },
    include: { items: true, booking: { include: { activity: true, session: true } }, user: true },
  });
}
