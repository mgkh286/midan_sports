import { prisma } from "@/lib/prisma";

export async function getFinancialReport(params: { from?: string; to?: string; sportId?: string }) {
  const from = params.from ? new Date(params.from) : new Date(new Date().setMonth(new Date().getMonth() - 1));
  const to = params.to ? new Date(params.to) : new Date();
  to.setHours(23, 59, 59, 999);

  const bookings = await prisma.booking.findMany({
    where: {
      createdAt: { gte: from, lte: to },
      status: { in: ["confirmed", "completed"] },
      ...(params.sportId ? { activity: { sportId: params.sportId } } : {}),
    },
    include: { activity: { include: { sport: true } }, couponUsage: true },
    orderBy: { createdAt: "desc" },
  });

  const grossRevenue = bookings.reduce((sum, b) => sum + Number(b.totalAmount) + Number(b.couponUsage?.discountAmount ?? 0), 0);
  const totalDiscount = bookings.reduce((sum, b) => sum + Number(b.couponUsage?.discountAmount ?? 0), 0);
  const netRevenue = grossRevenue - totalDiscount;

  return { bookings, from, to, grossRevenue, totalDiscount, netRevenue };
}
