"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId } from "@/server/repositories/trainer-repository";
import { markAttendance } from "@/server/services/attendance-service";
import type { AttendanceStatus } from "@prisma/client";

export async function markAttendanceAction(formData: FormData) {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  if (!trainer) throw new Error("Trainer profile not found");

  const sessionId = String(formData.get("sessionId"));
  const bookingParticipantId = String(formData.get("bookingParticipantId"));
  const status = String(formData.get("status")) as AttendanceStatus;

  await markAttendance({ sessionId, bookingParticipantId, status, recordedByUserId: user.id, method: "manual" });
  revalidatePath(`/trainer/sessions/${sessionId}`);
}
