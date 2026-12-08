"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { cancelBooking } from "@/server/services/booking-service";
import { submitReview, ReviewNotAllowedError } from "@/server/services/review-service";

export async function cancelBookingAction(formData: FormData) {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId"));

  await cancelBooking({ bookingId, userId: user.id, reason: "ألغاه العميل من حسابه" });
  revalidatePath(`/account/bookings/${bookingId}`);
  revalidatePath("/account/bookings");
}

export type ReviewState = { ok: boolean; error?: string };

export async function submitReviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await requireUser();
  const bookingId = String(formData.get("bookingId"));
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim();

  if (!comment || comment.length < 5) return { ok: false, error: "يرجى كتابة تعليق لا يقل عن 5 أحرف" };

  try {
    await submitReview({ userId: user.id, bookingId, rating, comment });
  } catch (err) {
    if (err instanceof ReviewNotAllowedError) return { ok: false, error: err.message };
    console.error("submit review failed", err);
    return { ok: false, error: "تعذر إرسال التقييم" };
  }

  revalidatePath(`/account/bookings/${bookingId}`);
  return { ok: true };
}
