import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/server/services/audit-service";
import type { z } from "zod";
import type { activityFormSchema, sessionFormSchema } from "@/server/validation/activity";

type ActivityFormInput = z.infer<typeof activityFormSchema>;
type SessionFormInput = z.infer<typeof sessionFormSchema>;

export async function createActivity(input: ActivityFormInput, actorUserId: string) {
  const activity = await prisma.activity.create({
    data: {
      slug: input.slug,
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      shortDescAr: input.shortDescAr,
      shortDescEn: input.shortDescEn,
      fullDescAr: input.fullDescAr,
      fullDescEn: input.fullDescEn,
      sportId: input.sportId,
      trainerId: input.trainerId || undefined,
      branchId: input.branchId || undefined,
      ageMin: input.ageMin,
      ageMax: input.ageMax,
      skillLevel: input.skillLevel,
      genderRequirement: input.genderRequirement,
      isFree: input.isFree === "on",
      priceAmount: input.isFree === "on" ? 0 : input.priceAmount,
      capacityDefault: input.capacityDefault,
      requiresHealthInfo: input.requiresHealthInfo === "on",
      status: "draft",
    },
  });

  await recordAuditLog({
    userId: actorUserId,
    action: "activity.created",
    entity: "Activity",
    entityId: activity.id,
    newValues: { titleAr: activity.titleAr, status: activity.status },
  });

  return activity;
}

export async function updateActivity(id: string, input: ActivityFormInput, actorUserId: string) {
  const before = await prisma.activity.findUniqueOrThrow({ where: { id } });

  const activity = await prisma.activity.update({
    where: { id },
    data: {
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      shortDescAr: input.shortDescAr,
      shortDescEn: input.shortDescEn,
      fullDescAr: input.fullDescAr,
      fullDescEn: input.fullDescEn,
      sportId: input.sportId,
      trainerId: input.trainerId || null,
      branchId: input.branchId || null,
      ageMin: input.ageMin,
      ageMax: input.ageMax,
      skillLevel: input.skillLevel,
      genderRequirement: input.genderRequirement,
      isFree: input.isFree === "on",
      priceAmount: input.isFree === "on" ? 0 : input.priceAmount,
      capacityDefault: input.capacityDefault,
      requiresHealthInfo: input.requiresHealthInfo === "on",
    },
  });

  if (Number(before.priceAmount) !== Number(activity.priceAmount)) {
    await recordAuditLog({
      userId: actorUserId,
      action: "activity.price_changed",
      entity: "Activity",
      entityId: activity.id,
      oldValues: { priceAmount: before.priceAmount.toString() },
      newValues: { priceAmount: activity.priceAmount.toString() },
    });
  }

  return activity;
}

export async function setActivityStatus(id: string, status: "draft" | "published" | "archived", actorUserId: string) {
  const before = await prisma.activity.findUniqueOrThrow({ where: { id } });
  const activity = await prisma.activity.update({ where: { id }, data: { status } });

  await recordAuditLog({
    userId: actorUserId,
    action: "activity.status_changed",
    entity: "Activity",
    entityId: id,
    oldValues: { status: before.status },
    newValues: { status: activity.status },
  });

  return activity;
}

export async function addSession(input: SessionFormInput, actorUserId: string) {
  const activity = await prisma.activity.findUniqueOrThrow({ where: { id: input.activityId } });
  const startAt = new Date(input.startAt);
  const endAt = new Date(startAt.getTime() + input.durationMinutes * 60000);

  const session = await prisma.session.create({
    data: {
      activityId: input.activityId,
      startAt,
      endAt,
      capacity: input.capacity,
      trainerId: input.trainerId || activity.trainerId,
      venueId: input.venueId || activity.venueId,
    },
  });

  await recordAuditLog({
    userId: actorUserId,
    action: "session.created",
    entity: "Session",
    entityId: session.id,
    newValues: { activityId: input.activityId, startAt: startAt.toISOString(), capacity: input.capacity },
  });

  return session;
}

export async function deleteSession(sessionId: string, actorUserId: string) {
  const session = await prisma.session.findUniqueOrThrow({ where: { id: sessionId } });
  if (session.bookedSeats > 0) {
    throw new Error("لا يمكن حذف جلسة تحتوي على حجوزات — قم بإلغائها بدلاً من ذلك");
  }
  await prisma.session.delete({ where: { id: sessionId } });
  await recordAuditLog({
    userId: actorUserId,
    action: "session.deleted",
    entity: "Session",
    entityId: sessionId,
    oldValues: { activityId: session.activityId, startAt: session.startAt.toISOString() },
  });
}
