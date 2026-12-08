"use server";

import { signUpSchema } from "@/server/validation/auth";
import { registerCustomer, EmailAlreadyRegisteredError } from "@/server/services/auth-service";
import { rateLimit } from "@/lib/rate-limit";

export type SignUpState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function signUpAction(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const email = String(formData.get("email") ?? "unknown").toLowerCase();
  const limit = rateLimit(`signup:${email}`, { max: 5, windowMs: 60 * 60 * 1000 });
  if (!limit.allowed) {
    return { ok: false, error: "محاولات كثيرة جداً. حاول مرة أخرى بعد قليل." };
  }

  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  try {
    await registerCustomer(parsed.data);
    return { ok: true };
  } catch (err) {
    if (err instanceof EmailAlreadyRegisteredError) {
      return { ok: false, error: err.message };
    }
    console.error("sign-up failed", err);
    return { ok: false, error: "حدث خطأ غير متوقع. حاول مرة أخرى." };
  }
}
