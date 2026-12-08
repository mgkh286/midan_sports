import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { updateGeneralSettingsAction } from "./actions";

export const metadata: Metadata = { title: "الإعدادات" };

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">الإعدادات العامة</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">
          هذه القيم تُقرأ من قاعدة البيانات في كل الموقع (الاسم، العملة، المنطقة الزمنية) — تعديلها هنا لا يتطلب أي تعديل على الكود.
        </p>
      </div>

      <form action={updateGeneralSettingsAction} className="max-w-xl rounded-xl border border-border bg-surface p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="اسم المنصة (عربي)" htmlFor="platformNameAr">
            <Input id="platformNameAr" name="platformNameAr" defaultValue={settings.platformNameAr} required />
          </Field>
          <Field label="اسم المنصة (إنجليزي)" htmlFor="platformNameEn">
            <Input id="platformNameEn" name="platformNameEn" dir="ltr" defaultValue={settings.platformNameEn} required />
          </Field>
          <Field label="العملة" htmlFor="currency">
            <Input id="currency" name="currency" dir="ltr" defaultValue={settings.currency} required />
          </Field>
          <Field label="المنطقة الزمنية" htmlFor="timezone">
            <Input id="timezone" name="timezone" dir="ltr" defaultValue={settings.timezone} required />
          </Field>
          <Field label="مقدمة رقم الهاتف" htmlFor="phoneCountryCode">
            <Input id="phoneCountryCode" name="phoneCountryCode" dir="ltr" defaultValue={settings.phoneCountryCode} required />
          </Field>
        </div>
        <div className="mt-5">
          <Button type="submit">حفظ الإعدادات</Button>
        </div>
      </form>
    </div>
  );
}
