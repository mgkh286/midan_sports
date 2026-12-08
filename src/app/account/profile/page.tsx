import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { updateProfileAction } from "./actions";

export const metadata: Metadata = { title: "الملف الشخصي" };

export default async function ProfilePage() {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id } });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">الملف الشخصي</h1>

      <form action={updateProfileAction} className="max-w-lg rounded-xl border border-border bg-surface p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field label="الاسم الأول" htmlFor="firstName">
            <Input id="firstName" name="firstName" defaultValue={user.firstName} required />
          </Field>
          <Field label="اسم العائلة" htmlFor="lastName">
            <Input id="lastName" name="lastName" defaultValue={user.lastName} required />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="البريد الإلكتروني" htmlFor="email" hint="لا يمكن تغيير البريد الإلكتروني حالياً">
            <Input id="email" defaultValue={user.email ?? ""} dir="ltr" disabled />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="رقم الهاتف" htmlFor="phone">
            <Input id="phone" name="phone" dir="ltr" placeholder="+974XXXXXXXX" defaultValue={user.phone ?? ""} />
          </Field>
        </div>
        <div className="mt-5">
          <Button type="submit">حفظ التغييرات</Button>
        </div>
      </form>
    </div>
  );
}
