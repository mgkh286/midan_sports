import { prisma } from "@/lib/prisma";

export class InvalidCouponError extends Error {}

export async function validateAndApplyCoupon(input: { code: string; bookingId: string; userId: string }) {
  const coupon = await prisma.coupon.findUnique({ where: { code: input.code.toUpperCase() } });
  if (!coupon || !coupon.isActive) throw new InvalidCouponError("كود الخصم غير صالح");

  const now = new Date();
  if (coupon.startAt && now < coupon.startAt) throw new InvalidCouponError("لم يبدأ سريان هذا الكود بعد");
  if (coupon.endAt && now > coupon.endAt) throw new InvalidCouponError("انتهت صلاحية هذا الكود");

  if (coupon.usageLimit !== null) {
    const totalUses = await prisma.couponUsage.count({ where: { couponId: coupon.id } });
    if (totalUses >= coupon.usageLimit) throw new InvalidCouponError("تم استنفاد عدد مرات استخدام هذا الكود");
  }
  if (coupon.usagePerUser !== null) {
    const userUses = await prisma.couponUsage.count({ where: { couponId: coupon.id, userId: input.userId } });
    if (userUses >= coupon.usagePerUser) throw new InvalidCouponError("لقد استخدمت هذا الكود من قبل");
  }

  const booking = await prisma.booking.findUniqueOrThrow({ where: { id: input.bookingId } });
  const subtotal = Number(booking.totalAmount);

  if (coupon.minPurchase !== null && subtotal < Number(coupon.minPurchase)) {
    throw new InvalidCouponError(`هذا الكود يتطلب حد أدنى للشراء ${coupon.minPurchase} ر.ق`);
  }

  let discount = coupon.type === "percentage" ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  if (coupon.maxDiscount !== null) discount = Math.min(discount, Number(coupon.maxDiscount));
  discount = Math.min(discount, subtotal);

  return prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({
      where: { id: booking.id },
      data: { totalAmount: subtotal - discount, couponId: coupon.id },
    });
    await tx.couponUsage.upsert({
      where: { bookingId: booking.id },
      update: { discountAmount: discount, couponId: coupon.id },
      create: { couponId: coupon.id, userId: input.userId, bookingId: booking.id, discountAmount: discount },
    });
    return { booking: updated, discount, subtotal };
  });
}
