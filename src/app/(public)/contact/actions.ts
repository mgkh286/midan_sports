"use server";

import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export type ContactState = { ok: boolean; error?: string };

export async function submitContactAction(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !email || !subject || !message) {
    return { ok: false, error: "يرجى تعبئة جميع الحقول المطلوبة" };
  }

  const limit = rateLimit(`contact:${email.toLowerCase()}`, { max: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.allowed) return { ok: false, error: "محاولات كثيرة جداً. حاول مرة أخرى لاحقاً." };

  await prisma.contactMessage.create({ data: { name, email, phone: phone || undefined, subject, message } });
  return { ok: true };
}
