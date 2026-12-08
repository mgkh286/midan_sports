import { describe, it, expect, afterEach } from "vitest";
import { createBooking, CapacityExceededError } from "@/server/services/booking-service";
import { makeBookableFixture, cleanupFixture, prisma } from "./helpers/fixtures";

describe("booking capacity", () => {
  let fixture: Awaited<ReturnType<typeof makeBookableFixture>> | undefined;

  afterEach(async () => {
    if (fixture) await cleanupFixture(fixture);
    fixture = undefined;
  });

  it("confirms a booking on a paid activity as pending_payment and increments bookedSeats", async () => {
    fixture = await makeBookableFixture({ price: 150, capacity: 5 });

    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Participant One" }],
    });

    expect(booking.status).toBe("pending_payment");
    expect(Number(booking.totalAmount)).toBe(150);

    const session = await prisma.session.findUniqueOrThrow({ where: { id: fixture.session.id } });
    expect(session.bookedSeats).toBe(1);
  });

  it("confirms a free activity booking immediately as confirmed", async () => {
    fixture = await makeBookableFixture({ price: 0, capacity: 5 });

    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Free Participant" }],
    });

    expect(booking.status).toBe("confirmed");
  });

  it("rejects a booking that would exceed session capacity", async () => {
    fixture = await makeBookableFixture({ price: 50, capacity: 2 });

    await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "A" }, { fullName: "B" }],
    });

    await expect(
      createBooking({
        userId: fixture.user.id,
        activityId: fixture.activity.id,
        sessionId: fixture.session.id,
        participants: [{ fullName: "C" }],
      }),
    ).rejects.toBeInstanceOf(CapacityExceededError);
  });

  it("never overbooks under concurrent requests for the last seats (row-lock guard)", async () => {
    fixture = await makeBookableFixture({ price: 50, capacity: 3 });

    const attempts = await Promise.all(
      Array.from({ length: 6 }, () =>
        createBooking({
          userId: fixture!.user.id,
          activityId: fixture!.activity.id,
          sessionId: fixture!.session.id,
          participants: [{ fullName: "Racer" }],
        }).catch((e) => e),
      ),
    );

    const succeeded = attempts.filter((a) => !(a instanceof Error));
    const session = await prisma.session.findUniqueOrThrow({ where: { id: fixture.session.id } });

    expect(succeeded).toHaveLength(3);
    expect(session.bookedSeats).toBe(3);
    expect(session.bookedSeats).toBeLessThanOrEqual(session.capacity);
  });
});
