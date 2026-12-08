"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signUpAction, type SignUpState } from "./actions";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

const initialState: SignUpState = { ok: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
    </Button>
  );
}

export function SignUpForm() {
  const [state, formAction] = useFormState(signUpAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.ok) router.push("/auth/sign-in?registered=1");
  }, [state.ok, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="الاسم الأول" htmlFor="firstName" error={state.fieldErrors?.firstName}>
          <Input id="firstName" name="firstName" required autoComplete="given-name" />
        </Field>
        <Field label="اسم العائلة" htmlFor="lastName" error={state.fieldErrors?.lastName}>
          <Input id="lastName" name="lastName" required autoComplete="family-name" />
        </Field>
      </div>
      <Field label="البريد الإلكتروني" htmlFor="email" error={state.fieldErrors?.email}>
        <Input id="email" name="email" type="email" required autoComplete="email" dir="ltr" />
      </Field>
      <Field label="رقم الهاتف (اختياري)" htmlFor="phone" error={state.fieldErrors?.phone} hint="مثال: ‎+97455512345">
        <Input id="phone" name="phone" type="tel" placeholder="+974XXXXXXXX" dir="ltr" />
      </Field>
      <Field label="كلمة المرور" htmlFor="password" error={state.fieldErrors?.password}>
        <Input id="password" name="password" type="password" required autoComplete="new-password" dir="ltr" />
      </Field>

      <label className="flex items-start gap-2 text-xs text-charcoal-700">
        <input type="checkbox" name="acceptTerms" className="mt-0.5" required />
        <span>
          أوافق على{" "}
          <a href="/terms" className="font-semibold text-navy-900 underline">
            الشروط والأحكام
          </a>{" "}
          و{" "}
          <a href="/privacy-policy" className="font-semibold text-navy-900 underline">
            سياسة الخصوصية
          </a>
        </span>
      </label>
      {state.fieldErrors?.acceptTerms && (
        <p className="text-xs font-medium text-error">{state.fieldErrors.acceptTerms}</p>
      )}

      {state.error && (
        <p className="rounded-md bg-error/10 px-3 py-2 text-sm font-medium text-error">{state.error}</p>
      )}

      <SubmitButton />
    </form>
  );
}
