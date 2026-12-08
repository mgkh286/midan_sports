"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { Activity, Sport, Trainer, Branch } from "@prisma/client";

export type ActivityFormState = { ok: boolean; error?: string; fieldErrors?: Record<string, string> };

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "جارٍ الحفظ..." : label}
    </Button>
  );
}

export function ActivityForm({
  action,
  initialState,
  activity,
  sports,
  trainers,
  branches,
  submitLabel,
}: {
  action: (state: ActivityFormState, formData: FormData) => Promise<ActivityFormState>;
  initialState: ActivityFormState;
  activity?: Activity;
  sports: Sport[];
  trainers: Trainer[];
  branches: Branch[];
  submitLabel: string;
}) {
  const [state, formAction] = useFormState(action, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="العنوان (عربي)" htmlFor="titleAr" error={state.fieldErrors?.titleAr}>
          <Input id="titleAr" name="titleAr" defaultValue={activity?.titleAr} required />
        </Field>
        <Field label="العنوان (إنجليزي)" htmlFor="titleEn" error={state.fieldErrors?.titleEn}>
          <Input id="titleEn" name="titleEn" dir="ltr" defaultValue={activity?.titleEn} required />
        </Field>
      </div>

      <Field label="الرابط (Slug)" htmlFor="slug" error={state.fieldErrors?.slug} hint="أحرف إنجليزية صغيرة وأرقام وشرطات فقط">
        <Input id="slug" name="slug" dir="ltr" defaultValue={activity?.slug} required disabled={!!activity} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="وصف مختصر (عربي)" htmlFor="shortDescAr" error={state.fieldErrors?.shortDescAr}>
          <Textarea id="shortDescAr" name="shortDescAr" defaultValue={activity?.shortDescAr} required />
        </Field>
        <Field label="وصف مختصر (إنجليزي)" htmlFor="shortDescEn" error={state.fieldErrors?.shortDescEn}>
          <Textarea id="shortDescEn" name="shortDescEn" dir="ltr" defaultValue={activity?.shortDescEn} required />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="الوصف الكامل (عربي)" htmlFor="fullDescAr" error={state.fieldErrors?.fullDescAr}>
          <Textarea id="fullDescAr" name="fullDescAr" defaultValue={activity?.fullDescAr} required />
        </Field>
        <Field label="الوصف الكامل (إنجليزي)" htmlFor="fullDescEn" error={state.fieldErrors?.fullDescEn}>
          <Textarea id="fullDescEn" name="fullDescEn" dir="ltr" defaultValue={activity?.fullDescEn} required />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Field label="الرياضة" htmlFor="sportId" error={state.fieldErrors?.sportId}>
          <Select id="sportId" name="sportId" defaultValue={activity?.sportId} required>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameAr}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="المدرب" htmlFor="trainerId">
          <Select id="trainerId" name="trainerId" defaultValue={activity?.trainerId ?? ""}>
            <option value="">بدون تحديد</option>
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nameAr}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="الفرع" htmlFor="branchId">
          <Select id="branchId" name="branchId" defaultValue={activity?.branchId ?? ""}>
            <option value="">بدون تحديد</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nameAr}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="العمر من" htmlFor="ageMin">
          <Input id="ageMin" name="ageMin" type="number" min={0} defaultValue={activity?.ageMin ?? undefined} />
        </Field>
        <Field label="العمر إلى" htmlFor="ageMax">
          <Input id="ageMax" name="ageMax" type="number" min={0} defaultValue={activity?.ageMax ?? undefined} />
        </Field>
        <Field label="المستوى" htmlFor="skillLevel">
          <Select id="skillLevel" name="skillLevel" defaultValue={activity?.skillLevel ?? "all_levels"}>
            <option value="beginner">مبتدئ</option>
            <option value="intermediate">متوسط</option>
            <option value="advanced">متقدم</option>
            <option value="all_levels">جميع المستويات</option>
          </Select>
        </Field>
        <Field label="الفئة" htmlFor="genderRequirement">
          <Select id="genderRequirement" name="genderRequirement" defaultValue={activity?.genderRequirement ?? "any"}>
            <option value="any">للجميع</option>
            <option value="male_only">رجال فقط</option>
            <option value="female_only">سيدات فقط</option>
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Field label="السعر (ر.ق)" htmlFor="priceAmount">
          <Input id="priceAmount" name="priceAmount" type="number" min={0} step="0.01" defaultValue={activity ? Number(activity.priceAmount) : 0} />
        </Field>
        <Field label="السعة الافتراضية" htmlFor="capacityDefault" error={state.fieldErrors?.capacityDefault}>
          <Input id="capacityDefault" name="capacityDefault" type="number" min={1} defaultValue={activity?.capacityDefault ?? 20} required />
        </Field>
        <div className="flex flex-col justify-end gap-3 pb-2.5">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" name="isFree" defaultChecked={activity?.isFree} /> نشاط مجاني
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" name="requiresHealthInfo" defaultChecked={activity?.requiresHealthInfo} /> يتطلب معلومات صحية
          </label>
        </div>
      </div>

      {state.error && <p className="rounded-md bg-error/10 px-3 py-2 text-sm font-medium text-error">{state.error}</p>}

      <div>
        <SubmitButton label={submitLabel} />
      </div>
    </form>
  );
}
