import { prisma } from "@/lib/prisma";

export class ReviewNotAllowedError extends Error {}

/**
 * Reviews are only accepted for a booking the user actually holds, and
 * only after that booking is marked completed — never for an activity
 * the reviewer never attended (brief §37).
 */
export async function submitReview(input: { userId: string; bookingId: string; rating: number; comment: string }) {
  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: input.bookingId } });
  if (booking.userId !== input.userId) throw new ReviewNotAllowedError("غير مصرح لك بتقييم هذا الحجز");
  if (booking.status !== "completed") throw new ReviewNotAllowedError("يمكن التقييم فقط بعد اكتمال النشاط");

  const existing = await prisma.review.findUnique({
    where: { bookingId_userId: { bookingId: booking.id, userId: input.userId } },
  });
  if (existing) throw new ReviewNotAllowedError("لقد قيّمت هذا الحجز من قبل");

  return prisma.review.create({
    data: {
      userId: input.userId,
      activityId: booking.activityId,
      bookingId: booking.id,
      rating: input.rating,
      comment: input.comment,
      status: "pending",
    },
  });
}
