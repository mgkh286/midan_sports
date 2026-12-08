"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { submitContactAction, type ContactState } from "./actions";

const initial: ContactState = { ok: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "جارٍ الإرسال..." : "إرسال الرسالة"}
    </Button>
  );
}

export function ContactForm() {
  const [state, formAction] = useFormState(submitContactAction, initial);

  if (state.ok) {
    return (
      <p className="rounded-md bg-success/10 px-4 py-3 text-sm font-semibold text-success">
        شكراً لتواصلك معنا! سيقوم فريقنا بالرد عليك في أقرب وقت ممكن.
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="الاسم" htmlFor="name">
          <Input id="name" name="name" required />
        </Field>
        <Field label="البريد الإلكتروني" htmlFor="email">
          <Input id="email" name="email" type="email" dir="ltr" required />
        </Field>
      </div>
      <Field label="رقم الهاتف (اختياري)" htmlFor="phone">
        <Input id="phone" name="phone" dir="ltr" placeholder="+974XXXXXXXX" />
      </Field>
      <Field label="الموضوع" htmlFor="subject">
        <Input id="subject" name="subject" required />
      </Field>
      <Field label="الرسالة" htmlFor="message">
        <Textarea id="message" name="message" required minLength={5} />
      </Field>
      {state.error && <p className="text-xs font-medium text-error">{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
