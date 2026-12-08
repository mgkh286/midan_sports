import { Prisma, type Session } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ParticipantInput } from "@/server/validation/booking";

export class CapacityExceededError extends Error {
  constructor() {
    super("لا توجد مقاعد كافية متاحة لهذه الجلسة");
  }
}

export class SessionNotBookableError extends Error {
  constructor() {
    super("لم تعد هذه الجلسة متاحة للحجز");
  }
}

function generateBookingNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 899999);
  return `MID-${year}-${rand}`;
}

/**
 * The one function in the codebase where overbooking could happen if we
 * get this wrong — see docs/ARCHITECTURE.md §4. We lock the session row
 * with SELECT ... FOR UPDATE inside a transaction, re-check capacity
 * under that lock, then write. Two concurrent requests for the last seat
 * serialize on the row lock instead of racing.
 */
export async function createBooking(input: {
  userId: string;
  activityId: string;
  sessionId: string;
  participants: ParticipantInput[];
}) {
  return prisma.$transaction(async (tx) => {
    const [locked] = await tx.$queryRaw<Session[]>(
      Prisma.sql`SELECT * FROM sessions WHERE id = ${input.sessionId} FOR UPDATE`,
    );
    if (!locked || locked.status !== "scheduled") throw new SessionNotBookableError();

    const requestedSeats = input.participants.length;
    if (locked.bookedSeats + requestedSeats > locked.capacity) {
      throw new CapacityExceededError();
    }

    const activity = await tx.activity.findUniqueOrThrow({ where: { id: input.activityId } });
    const totalAmount = Number(activity.priceAmount) * requestedSeats;
    const status = activity.isFree ? "confirmed" : "pending_payment";

    const booking = await tx.booking.create({
      data: {
        bookingNumber: generateBookingNumber(),
        userId: input.userId,
        activityId: input.activityId,
        sessionId: input.sessionId,
        status,
        participantsCount: requestedSeats,
        totalAmount,
        currency: activity.currency,
        participants: {
          create: input.participants.map((p) => ({
            fullName: p.fullName,
            age: p.age,
            gender: p.gender,
            phone: p.phone,
            emergencyContact: p.emergencyContact,
            healthInfo: activity.requiresHealthInfo ? p.healthInfo : undefined,
            experienceLevel: p.experienceLevel,
            dependentId: p.dependentId,
          })),
        },
      },
    });

    await tx.session.update({
      where: { id: input.sessionId },
      data: { bookedSeats: { increment: requestedSeats } },
    });

    if (activity.isFree) {
      await tx.notification.create({
        data: {
          userId: input.userId,
          type: "booking_confirmed",
          titleAr: "تم تأكيد حجزك",
          titleEn: "Your booking is confirmed",
          bodyAr: `تم تأكيد حجزك في "${activity.titleAr}". رقم الحجز: ${booking.bookingNumber}`,
          bodyEn: `Your booking for "${activity.titleEn}" is confirmed. Booking #${booking.bookingNumber}`,
          channel: "in_app",
        },
      });
    }

    return booking;
  });
}

export async function joinWaitlist(input: { userId: string; sessionId: string }) {
  const existing = await prisma.waitlist.findUnique({
    where: { sessionId_userId: { sessionId: input.sessionId, userId: input.userId } },
  });
  if (existing) return existing;

  const lastPosition = await prisma.waitlist.count({ where: { sessionId: input.sessionId } });

  return prisma.waitlist.create({
    data: { sessionId: input.sessionId, userId: input.userId, position: lastPosition + 1 },
  });
}

export async function cancelBooking(input: { bookingId: string; userId: string; reason?: string }) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUniqueOrThrow({ where: { id: input.bookingId } });
    if (booking.userId !== input.userId) throw new Error("غير مصرح لك بإلغاء هذا الحجز");
    if (!["confirmed", "pending_payment"].includes(booking.status)) {
      throw new Error("لا يمكن إلغاء هذا الحجز في حالته الحالية");
    }

    await tx.booking.update({
      where: { id: booking.id },
      data: { status: "cancelled", cancelledAt: new Date(), cancellationReason: input.reason },
    });

    await tx.session.update({
      where: { id: booking.sessionId },
      data: { bookedSeats: { decrement: booking.participantsCount } },
    });

    return booking;
  });
}
