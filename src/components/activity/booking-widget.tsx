"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { formatPrice, formatSessionDate, formatSessionTime, seatsLeft } from "@/lib/format";
import { bookActivityAction, joinWaitlistAction, type BookState } from "@/app/(public)/activities/[slug]/actions";
import type { Session } from "@prisma/client";

const initialState: BookState = { ok: false };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "جارٍ المعالجة..." : label}
    </Button>
  );
}

export function BookingWidget({
  activityId,
  activitySlug,
  sessions,
  price,
  isFree,
  requiresHealthInfo,
  maxParticipants,
  isAuthenticated,
}: {
  activityId: string;
  activitySlug: string;
  sessions: Session[];
  price: string;
  isFree: boolean;
  requiresHealthInfo: boolean;
  maxParticipants: number;
  isAuthenticated: boolean;
}) {
  const [sessionId, setSessionId] = useState(sessions[0]?.id ?? "");
  const [participantsCount, setParticipantsCount] = useState(1);
  const [state, formAction] = useFormState(bookActivityAction, initialState);

  const selectedSession = sessions.find((s) => s.id === sessionId);
  const left = selectedSession ? seatsLeft(selectedSession.capacity, selectedSession.bookedSeats) : 0;
  const isFull = !!selectedSession && left === 0;
  const total = Number(price) * participantsCount;

  if (sessions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-center">
        <p className="text-sm font-semibold text-charcoal-900">لا توجد مواعيد قادمة حالياً</p>
        <p className="mt-1 text-xs text-charcoal-700/60">تابعنا لمعرفة المواعيد الجديدة قريباً.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-card">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="font-mono text-2xl font-bold text-navy-900">{formatPrice(price, isFree)}</span>
        {isFree && <span className="text-xs font-semibold text-charcoal-700/60">للشخص الواحد</span>}
      </div>

      <div className="mb-4">
        <label className="mb-1.5 block text-sm font-semibold text-charcoal-900">اختر الموعد</label>
        <div className="flex flex-col gap-2">
          {sessions.map((s) => {
            const sLeft = seatsLeft(s.capacity, s.bookedSeats);
            return (
              <label
                key={s.id}
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 text-sm ${
                  sessionId === s.id ? "border-navy-900 bg-navy-900/5" : "border-border"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input type="radio" name="sessionPicker" checked={sessionId === s.id} onChange={() => setSessionId(s.id)} />
                  <span>
                    {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)}
                  </span>
                </span>
                <span className={sLeft === 0 ? "text-error" : sLeft <= 3 ? "text-warning" : "text-charcoal-700/60"}>
                  {sLeft === 0 ? "مكتمل" : `${sLeft} مقعد`}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {isFull ? (
        <form action={joinWaitlistAction} className="flex flex-col gap-3">
          <input type="hidden" name="sessionId" value={sessionId} />
          <input type="hidden" name="activitySlug" value={activitySlug} />
          <p className="rounded-md bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
            هذه الجلسة مكتملة العدد حالياً — يمكنك الانضمام لقائمة الانتظار وسيتم إشعارك عند توفر مقعد.
          </p>
          <Button type="submit" variant="secondary" className="w-full">
            الانضمام لقائمة الانتظار
          </Button>
        </form>
      ) : (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="activityId" value={activityId} />
          <input type="hidden" name="activitySlug" value={activitySlug} />
          <input type="hidden" name="sessionId" value={sessionId} />
          <input type="hidden" name="participantsCount" value={participantsCount} />

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-charcoal-900">عدد المشاركين</label>
            <Select
              value={participantsCount}
              onChange={(e) => setParticipantsCount(Number(e.target.value))}
            >
              {Array.from({ length: Math.min(maxParticipants, left || maxParticipants) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </div>

          {Array.from({ length: participantsCount }).map((_, i) => (
            <fieldset key={i} className="flex flex-col gap-3 rounded-lg border border-border p-3">
              <legend className="px-1 text-xs font-bold text-charcoal-700">
                بيانات المشارك {participantsCount > 1 ? i + 1 : ""}
              </legend>
              <Field label="الاسم الكامل" htmlFor={`participant_${i}_fullName`}>
                <Input id={`participant_${i}_fullName`} name={`participant_${i}_fullName`} required />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="العمر" htmlFor={`participant_${i}_age`}>
                  <Input id={`participant_${i}_age`} name={`participant_${i}_age`} type="number" min={1} max={100} />
                </Field>
                <Field label="رقم الهاتف" htmlFor={`participant_${i}_phone`}>
                  <Input id={`participant_${i}_phone`} name={`participant_${i}_phone`} type="tel" dir="ltr" placeholder="+974XXXXXXXX" />
                </Field>
              </div>
              <Field label="رقم للطوارئ (اختياري)" htmlFor={`participant_${i}_emergencyContact`}>
                <Input id={`participant_${i}_emergencyContact`} name={`participant_${i}_emergencyContact`} dir="ltr" />
              </Field>
              {requiresHealthInfo && (
                <Field label="معلومات صحية مهمة (اختياري)" htmlFor={`participant_${i}_healthInfo`}>
                  <Input id={`participant_${i}_healthInfo`} name={`participant_${i}_healthInfo`} />
                </Field>
              )}
            </fieldset>
          ))}

          <label className="flex items-start gap-2 text-xs text-charcoal-700">
            <input type="checkbox" name="acceptTerms" required className="mt-0.5" />
            <span>أوافق على الشروط والأحكام وسياسة الإلغاء الخاصة بهذا النشاط</span>
          </label>

          {state.error && <p className="rounded-md bg-error/10 px-3 py-2 text-xs font-medium text-error">{state.error}</p>}

          <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
            <span className="font-semibold text-charcoal-700">الإجمالي</span>
            <span className="font-mono font-bold text-navy-900">{formatPrice(String(total), isFree)}</span>
          </div>

          <SubmitButton label={isFree ? "سجّل مجاناً" : "احجز الآن"} />
          {!isAuthenticated && (
            <p className="text-center text-xs text-charcoal-700/60">سيُطلب منك تسجيل الدخول لإتمام الحجز</p>
          )}
        </form>
      )}
    </div>
  );
}
