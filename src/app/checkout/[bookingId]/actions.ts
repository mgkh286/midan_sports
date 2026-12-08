"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { validateAndApplyCoupon, InvalidCouponError } from "@/server/services/coupon-service";
import { processBookingPayment, PaymentDeclinedError } from "@/server/services/payment-service";

export type CheckoutState = { ok: boolean; error?: string };

export async function applyCouponAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId"));
  const code = String(formData.get("code") ?? "").trim();

  if (!code) return { ok: false, error: "أدخل كود الخصم" };

  try {
    await validateAndApplyCoupon({ code, bookingId, userId: user.id });
    revalidatePath(`/checkout/${bookingId}`);
    return { ok: true };
  } catch (err) {
    if (err instanceof InvalidCouponError) return { ok: false, error: err.message };
    console.error("coupon apply failed", err);
    return { ok: false, error: "تعذر تطبيق كود الخصم" };
  }
}

export async function payAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId"));
  const cardNumber = String(formData.get("cardNumber") ?? "");

  try {
    await processBookingPayment({ bookingId, userId: user.id, cardNumber });
  } catch (err) {
    if (err instanceof PaymentDeclinedError) return { ok: false, error: err.message };
    if (err && typeof err === "object" && "digest" in err) throw err;
    console.error("payment failed", err);
    return { ok: false, error: "حدث خطأ أثناء الدفع" };
  }

  redirect(`/account/bookings/${bookingId}?justBooked=1`);
}
