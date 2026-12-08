import { describe, it, expect, afterEach } from "vitest";
import { createBooking } from "@/server/services/booking-service";
import { validateAndApplyCoupon, InvalidCouponError } from "@/server/services/coupon-service";
import { processBookingPayment, PaymentDeclinedError } from "@/server/services/payment-service";
import { makeBookableFixture, cleanupFixture, prisma } from "./helpers/fixtures";

describe("coupons and payment idempotency", () => {
  let fixture: Awaited<ReturnType<typeof makeBookableFixture>> | undefined;
  let couponCode: string | undefined;

  afterEach(async () => {
    // cleanupFixture removes couponUsage rows first; the coupon itself
    // (a foreign key target) can only be deleted after that.
    if (fixture) await cleanupFixture(fixture);
    if (couponCode) await prisma.coupon.deleteMany({ where: { code: couponCode } });
    fixture = undefined;
    couponCode = undefined;
  });

  it("applies a percentage discount capped by maxDiscount", async () => {
    fixture = await makeBookableFixture({ price: 200, capacity: 5 });
    couponCode = `TEST${fixture.suffix.toUpperCase()}`;
    await prisma.coupon.create({
      data: { code: couponCode, type: "percentage", value: 50, maxDiscount: 60, isActive: true },
    });

    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Payer" }],
    });

    const { discount, booking: updated } = await validateAndApplyCoupon({
      code: couponCode,
      bookingId: booking.id,
      userId: fixture.user.id,
    });

    // 50% of 200 = 100, capped at maxDiscount 60
    expect(discount).toBe(60);
    expect(Number(updated.totalAmount)).toBe(140);
  });

  it("rejects a coupon below its minimum purchase", async () => {
    fixture = await makeBookableFixture({ price: 30, capacity: 5 });
    couponCode = `MIN${fixture.suffix.toUpperCase()}`;
    await prisma.coupon.create({
      data: { code: couponCode, type: "fixed", value: 10, minPurchase: 100, isActive: true },
    });

    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Payer" }],
    });

    await expect(
      validateAndApplyCoupon({ code: couponCode, bookingId: booking.id, userId: fixture.user.id }),
    ).rejects.toBeInstanceOf(InvalidCouponError);
  });

  it("declines a test card ending in 0000 and records a failed payment", async () => {
    fixture = await makeBookableFixture({ price: 80, capacity: 5 });
    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Payer" }],
    });

    await expect(
      processBookingPayment({ bookingId: booking.id, userId: fixture.user.id, cardNumber: "4242000000000000" }),
    ).rejects.toBeInstanceOf(PaymentDeclinedError);

    const failed = await prisma.payment.findFirst({ where: { bookingId: booking.id, status: "failed" } });
    expect(failed).not.toBeNull();
  });

  it("is idempotent: paying twice never double-charges", async () => {
    fixture = await makeBookableFixture({ price: 80, capacity: 5 });
    const booking = await createBooking({
      userId: fixture.user.id,
      activityId: fixture.activity.id,
      sessionId: fixture.session.id,
      participants: [{ fullName: "Payer" }],
    });

    await processBookingPayment({ bookingId: booking.id, userId: fixture.user.id, cardNumber: "4242424242424242" });
    const second = await processBookingPayment({ bookingId: booking.id, userId: fixture.user.id, cardNumber: "4242424242424242" });

    expect(second.alreadyPaid).toBe(true);
    const paidPayments = await prisma.payment.count({ where: { bookingId: booking.id, status: "paid" } });
    expect(paidPayments).toBe(1);

    const invoice = await prisma.invoice.findUnique({ where: { bookingId: booking.id } });
    expect(invoice).not.toBeNull();
    expect(Number(invoice!.total)).toBe(80);
  });
});
