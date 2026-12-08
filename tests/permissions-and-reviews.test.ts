import { describe, it, expect, afterEach } from "vitest";
import { createBooking } from "@/server/services/booking-service";
import { submitReview, ReviewNotAllowedError } from "@/server/services/review-service";
import { getSessionForTrainer } from "@/server/repositories/trainer-repository";
import { makeBookableFixture, cleanupFixture, prisma } from "./helpers/fixtures";

describe("server-side authorization boundaries", () => {
  let fixture: Awaited<ReturnType<typeof makeBookableFixture>> | undefined;

  afterEach(async () => {
    if (fixture) await cleanupFixture(fixture);
    fixture = undefined;
  });

  it("a trainer query scoped to the wrong trainerId returns nothing (data-layer isolation)", async () => {
    fixture = await makeBookableFixture();
    const otherTrainer = await prisma.trainer.create({ data: { slug: `other-${fixture.suffix}`, nameAr: "أخرى", nameEn: "Other" } });

    const result = await getSessionForTrainer(fixture.session.id, otherTrainer.id);
    expect(result).toBeNull();

    await prisma.trainer.delete({ where: { id: otherTrainer.id } });
  });

  it("rejects a review for a booking that is not yet completed", async () => {
    fixture = await makeBookableFixture({ price: 0 });
    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Reviewer" }],
    });
    expect(booking.status).toBe("confirmed"); // not "completed"

    await expect(
      submitReview({ userId: fixture.user.id, bookingId: booking.id, rating: 5, comment: "Great!" }),
    ).rejects.toBeInstanceOf(ReviewNotAllowedError);
  });

  it("rejects a review submitted by someone other than the booking's owner", async () => {
    fixture = await makeBookableFixture({ price: 0 });
    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Reviewer" }],
    });
    await prisma.booking.update({ where: { id: booking.id }, data: { status: "completed" } });

    const intruder = await prisma.user.create({
      data: { email: `intruder-${fixture.suffix}@example.qa`, firstName: "I", lastName: "N", status: "active" },
    });

    await expect(
      submitReview({ userId: intruder.id, bookingId: booking.id, rating: 1, comment: "not mine" }),
    ).rejects.toBeInstanceOf(ReviewNotAllowedError);

    await prisma.user.delete({ where: { id: intruder.id } });
  });

  it("allows exactly one review per booking", async () => {
    fixture = await makeBookableFixture({ price: 0 });
    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Reviewer" }],
    });
    await prisma.booking.update({ where: { id: booking.id }, data: { status: "completed" } });

    await submitReview({ userId: fixture.user.id, bookingId: booking.id, rating: 5, comment: "First review" });

    await expect(
      submitReview({ userId: fixture.user.id, bookingId: booking.id, rating: 4, comment: "Second attempt" }),
    ).rejects.toBeInstanceOf(ReviewNotAllowedError);
  });
});
