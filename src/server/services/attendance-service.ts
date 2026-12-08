import { prisma } from "@/lib/prisma";
import type { AttendanceStatus, AttendanceMethod } from "@prisma/client";

export async function markAttendance(input: {
  sessionId: string;
  bookingParticipantId: string;
  status: AttendanceStatus;
  recordedByUserId: string;
  method?: AttendanceMethod;
}) {
  return prisma.attendance.upsert({
    where: {
      sessionId_bookingParticipantId: {
        sessionId: input.sessionId,
        bookingParticipantId: input.bookingParticipantId,
      },
    },
    update: { status: input.status, recordedByUserId: input.recordedByUserId, method: input.method ?? "manual" },
    create: {
      sessionId: input.sessionId,
      bookingParticipantId: input.bookingParticipantId,
      status: input.status,
      recordedByUserId: input.recordedByUserId,
      method: input.method ?? "manual",
    },
  });
}

/** Resolves a booking from its opaque QR token, scoped to one session, for check-in scanning. */
export async function findBookingByQrToken(qrToken: string, sessionId: string) {
  return prisma.booking.findFirst({
    where: { qrToken, sessionId },
    include: { participants: true },
  });
}
