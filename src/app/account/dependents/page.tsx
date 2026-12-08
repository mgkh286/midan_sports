import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { listDependentsForGuardian } from "@/server/repositories/user-repository";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { addDependentAction, removeDependentAction } from "./actions";

export const metadata: Metadata = { title: "أبنائي" };

export default async function DependentsPage() {
  const user = await requireUser();
  const dependents = await listDependentsForGuardian(user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">أبنائي</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">
          أضف ملفات أبنائك لتتمكن من حجز الأنشطة الرياضية نيابةً عنهم ومتابعة مواعيدهم وحضورهم.
        </p>
      </div>

      {dependents.length > 0 && (
        <div className="flex flex-col gap-3">
          {dependents.map((d) => (
            <div key={d.id} className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
              <div>
                <p className="font-semibold text-charcoal-900">{d.fullName}</p>
                <p className="text-xs text-charcoal-700/60">
                  {d.relationship ?? "-"} · تاريخ الميلاد: {d.dateOfBirth.toLocaleDateString("ar-QA")}
                </p>
              </div>
              <form action={removeDependentAction}>
                <input type="hidden" name="id" value={d.id} />
                <button type="submit" className="text-xs font-semibold text-error hover:underline">
                  إزالة
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      <div className="max-w-lg rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 text-sm font-bold text-charcoal-900">إضافة ابن/ابنة</h2>
        <form action={addDependentAction} className="flex flex-col gap-4">
          <Field label="الاسم الكامل" htmlFor="fullName">
            <Input id="fullName" name="fullName" required />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="تاريخ الميلاد" htmlFor="dateOfBirth">
              <Input id="dateOfBirth" name="dateOfBirth" type="date" required />
            </Field>
            <Field label="صلة القرابة" htmlFor="relationship">
              <Select id="relationship" name="relationship" defaultValue="son">
                <option value="son">ابن</option>
                <option value="daughter">ابنة</option>
                <option value="other">أخرى</option>
              </Select>
            </Field>
          </div>
          <Field label="رقم للطوارئ (اختياري)" htmlFor="emergencyContact">
            <Input id="emergencyContact" name="emergencyContact" dir="ltr" placeholder="+974XXXXXXXX" />
          </Field>
          <div>
            <Button type="submit">إضافة</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
