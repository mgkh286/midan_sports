"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { applyCouponAction, payAction, type CheckoutState } from "./actions";

const initial: CheckoutState = { ok: false };

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

export function CouponForm({ bookingId }: { bookingId: string }) {
  const [state, action] = useFormState(applyCouponAction, initial);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="bookingId" value={bookingId} />
      <div className="flex gap-2">
        <Input name="code" placeholder="كود الخصم" dir="ltr" className="flex-1" />
        <Button type="submit" variant="outline" size="sm">
          تطبيق
        </Button>
      </div>
      {state.error && <p className="text-xs font-medium text-error">{state.error}</p>}
      {state.ok && <p className="text-xs font-medium text-success">تم تطبيق الخصم بنجاح</p>}
    </form>
  );
}

export function PaymentForm({ bookingId }: { bookingId: string }) {
  const [state, action] = useFormState(payAction, initial);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="bookingId" value={bookingId} />
      <Field label="رقم البطاقة" htmlFor="cardNumber" hint="جرّب رقماً ينتهي بـ 0000 لمحاكاة فشل الدفع">
        <Input id="cardNumber" name="cardNumber" dir="ltr" placeholder="4242 4242 4242 4242" required maxLength={19} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="تاريخ الانتهاء" htmlFor="expiry">
          <Input id="expiry" name="expiry" dir="ltr" placeholder="MM/YY" required />
        </Field>
        <Field label="CVV" htmlFor="cvv">
          <Input id="cvv" name="cvv" dir="ltr" placeholder="123" required maxLength={4} />
        </Field>
      </div>
      {state.error && <p className="rounded-md bg-error/10 px-3 py-2 text-xs font-medium text-error">{state.error}</p>}
      <SubmitButton label="ادفع الآن" pendingLabel="جارٍ معالجة الدفع..." />
      <p className="text-center text-[11px] text-charcoal-700/50">
        بيئة دفع تجريبية (Mock) — لا يتم إرسال بيانات بطاقات حقيقية أو تخزينها.
      </p>
    </form>
  );
}
