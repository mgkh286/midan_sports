"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const registered = params.get("registered") === "1";
  const callbackUrl = params.get("callbackUrl") ?? "/account";

  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
      });
      if (res?.error) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4">
      {registered && (
        <p className="rounded-md bg-success/10 px-3 py-2 text-sm font-medium text-success">
          تم إنشاء حسابك بنجاح. سجّل الدخول للمتابعة.
        </p>
      )}
      <Field label="البريد الإلكتروني" htmlFor="email">
        <Input id="email" name="email" type="email" required autoComplete="email" dir="ltr" />
      </Field>
      <Field label="كلمة المرور" htmlFor="password">
        <Input id="password" name="password" type="password" required autoComplete="current-password" dir="ltr" />
      </Field>
      {error && <p className="rounded-md bg-error/10 px-3 py-2 text-sm font-medium text-error">{error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "جارٍ الدخول..." : "تسجيل الدخول"}
      </Button>
    </form>
  );
}
