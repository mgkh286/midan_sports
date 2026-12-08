"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/session";
import { createBookingSchema } from "@/server/validation/booking";
import { createBooking, joinWaitlist, CapacityExceededError, SessionNotBookableError } from "@/server/services/booking-service";
import { rateLimit } from "@/lib/rate-limit";

export type BookState = { ok: boolean; error?: string; full?: boolean; sessionId?: string };

export async function bookActivityAction(_prev: BookState, formData: FormData): Promise<BookState> {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/activities/${formData.get("activitySlug")}`)}`);
  }

  // Blunts seat-hoarding / booking-spam against limited-capacity sessions.
  const limit = rateLimit(`book:${session.user.id}`, { max: 10, windowMs: 60 * 60 * 1000 });
  if (!limit.allowed) {
    return { ok: false, error: "لقد قمت بعدد كبير من محاولات الحجز. حاول مرة أخرى بعد قليل." };
  }

  const count = Number(formData.get("participantsCount") ?? "1");
  const participants = Array.from({ length: count }, (_, i) => ({
    fullName: String(formData.get(`participant_${i}_fullName`) ?? ""),
    age: formData.get(`participant_${i}_age`) || undefined,
    gender: formData.get(`participant_${i}_gender`) || undefined,
    phone: formData.get(`participant_${i}_phone`) || undefined,
    emergencyContact: formData.get(`participant_${i}_emergencyContact`) || undefined,
    healthInfo: formData.get(`participant_${i}_healthInfo`) || undefined,
    experienceLevel: formData.get(`participant_${i}_experienceLevel`) || undefined,
  }));

  const parsed = createBookingSchema.safeParse({
    activityId: formData.get("activityId"),
    sessionId: formData.get("sessionId"),
    participants,
    acceptTerms: formData.get("acceptTerms"),
  });

  if (!parsed.success) {
    return { ok: false, error: "يرجى تعبئة جميع الحقول المطلوبة والموافقة على الشروط." };
  }

  try {
    const booking = await createBooking({
      userId: session.user.id,
      activityId: parsed.data.activityId,
      sessionId: parsed.data.sessionId,
      participants: parsed.data.participants,
    });

    revalidatePath(`/activities/${formData.get("activitySlug")}`);

    if (booking.status === "confirmed") {
      redirect(`/account/bookings/${booking.id}?justBooked=1`);
    }
    redirect(`/checkout/${booking.id}`);
  } catch (err) {
    if (err instanceof CapacityExceededError || err instanceof SessionNotBookableError) {
      return { ok: false, error: err.message, full: true, sessionId: parsed.data.sessionId };
    }
    if (err && typeof err === "object" && "digest" in err) throw err; // let Next.js redirects/errors propagate
    console.error("booking failed", err);
    return { ok: false, error: "تعذر إتمام الحجز. حاول مرة أخرى." };
  }
}

export async function joinWaitlistAction(formData: FormData) {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/activities/${formData.get("activitySlug")}`)}`);
  }

  await joinWaitlist({ userId: session.user.id, sessionId: String(formData.get("sessionId")) });
  redirect(`/activities/${formData.get("activitySlug")}?waitlisted=1`);
}
