import { prisma } from "@/lib/prisma";

export function listBookingsForUser(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      activity: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, sport: true, branch: true } },
      session: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      invoice: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export function getBookingForUser(bookingId: string, userId: string) {
  return prisma.booking.findFirst({
    where: { id: bookingId, userId },
    include: {
      activity: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, sport: true, branch: true, trainer: true } },
      session: true,
      participants: true,
      payments: { orderBy: { createdAt: "desc" } },
      invoice: { include: { items: true } },
      couponUsage: { include: { coupon: true } },
      reviews: true,
    },
  });
}
