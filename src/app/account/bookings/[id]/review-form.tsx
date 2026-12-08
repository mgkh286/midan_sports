"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState } from "react";
import { Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { submitReviewAction, type ReviewState } from "./actions";

const initial: ReviewState = { ok: false };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending ? "جارٍ الإرسال..." : "إرسال التقييم"}
    </Button>
  );
}

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const [state, formAction] = useFormState(submitReviewAction, initial);
  const [rating, setRating] = useState(5);

  if (state.ok) {
    return <p className="rounded-md bg-success/10 px-3 py-2 text-sm font-medium text-success">شكراً لك! تم إرسال تقييمك وسيظهر بعد المراجعة.</p>;
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1 text-xl text-lime-500" role="radiogroup" aria-label="التقييم">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} من 5`}
            className={n <= rating ? "" : "text-charcoal-700/20"}
          >
            ★
          </button>
        ))}
      </div>
      <Textarea name="comment" placeholder="شاركنا رأيك في هذا النشاط..." required minLength={5} />
      {state.error && <p className="text-xs font-medium text-error">{state.error}</p>}
      <div>
        <SubmitButton />
      </div>
    </form>
  );
}
