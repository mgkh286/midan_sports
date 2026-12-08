import { randomUUID } from "crypto";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

/** Builds an isolated activity + session + customer for one test, so
 * tests never depend on (or corrupt) prisma/seed.ts's demo data. */
export async function makeBookableFixture(opts: { price?: number; capacity?: number } = {}) {
  const suffix = randomUUID().slice(0, 8);
  const price = opts.price ?? 100;
  const capacity = opts.capacity ?? 5;

  const sport = await prisma.sport.create({ data: { slug: `test-sport-${suffix}`, nameAr: "رياضة اختبار", nameEn: "Test Sport" } });
  const branch = await prisma.branch.create({
    data: { slug: `test-branch-${suffix}`, nameAr: "فرع اختبار", nameEn: "Test Branch", city: "الدوحة" },
  });
  const activity = await prisma.activity.create({
    data: {
      slug: `test-activity-${suffix}`,
      titleAr: "نشاط اختبار",
      titleEn: "Test Activity",
      shortDescAr: "وصف",
      shortDescEn: "desc",
      fullDescAr: "وصف كامل",
      fullDescEn: "full desc",
      sportId: sport.id,
      branchId: branch.id,
      isFree: price === 0,
      priceAmount: price,
      capacityDefault: capacity,
      status: "published",
    },
  });
  const session = await prisma.session.create({
    data: {
      activityId: activity.id,
      startAt: new Date(Date.now() + 7 * 86400000),
      endAt: new Date(Date.now() + 7 * 86400000 + 3600000),
      capacity,
      bookedSeats: 0,
    },
  });
  const user = await prisma.user.create({
    data: { email: `test-${suffix}@example.qa`, firstName: "Test", lastName: "User", status: "active" },
  });

  return { sport, branch, activity, session, user, suffix };
}

export async function cleanupFixture(fixture: Awaited<ReturnType<typeof makeBookableFixture>>) {
  await prisma.attendance.deleteMany({ where: { sessionId: fixture.session.id } });
  await prisma.review.deleteMany({ where: { activityId: fixture.activity.id } });
  await prisma.couponUsage.deleteMany({ where: { booking: { activityId: fixture.activity.id } } });
  await prisma.payment.deleteMany({ where: { booking: { activityId: fixture.activity.id } } });
  await prisma.invoice.deleteMany({ where: { booking: { activityId: fixture.activity.id } } });
  await prisma.bookingParticipant.deleteMany({ where: { booking: { activityId: fixture.activity.id } } });
  await prisma.booking.deleteMany({ where: { activityId: fixture.activity.id } });
  await prisma.session.deleteMany({ where: { activityId: fixture.activity.id } });
  await prisma.activity.delete({ where: { id: fixture.activity.id } });
  await prisma.branch.delete({ where: { id: fixture.branch.id } });
  await prisma.sport.delete({ where: { id: fixture.sport.id } });
  await prisma.notification.deleteMany({ where: { userId: fixture.user.id } });
  await prisma.user.delete({ where: { id: fixture.user.id } });
}
