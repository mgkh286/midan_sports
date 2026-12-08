import { prisma } from "@/lib/prisma";

export function getTrainerByUserId(userId: string) {
  return prisma.trainer.findUnique({ where: { userId } });
}

export function listSessionsForTrainer(trainerId: string) {
  return prisma.session.findMany({
    where: { trainerId },
    include: {
      activity: { include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } },
      venue: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { startAt: "desc" },
  });
}

// Trainers can only ever query sessions scoped to their own trainerId —
// this is the actual access boundary (server-side), not a hidden nav
// link. See docs/ARCHITECTURE.md §8.
export function getSessionForTrainer(sessionId: string, trainerId: string) {
  return prisma.session.findFirst({
    where: { id: sessionId, trainerId },
    include: {
      activity: true,
      venue: true,
      bookings: {
        where: { status: { in: ["confirmed", "completed"] } },
        include: {
          participants: { include: { attendance: { where: { sessionId } } } },
          user: { select: { firstName: true, lastName: true, phone: true } },
        },
      },
    },
  });
}

export function listReviewsForTrainer(trainerId: string) {
  return prisma.review.findMany({
    where: { trainerId, status: "published" },
    include: { user: { select: { firstName: true, lastName: true } }, activity: { select: { titleAr: true } } },
    orderBy: { createdAt: "desc" },
  });
}
