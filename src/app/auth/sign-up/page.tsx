import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "../auth-shell";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "إنشاء حساب" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="إنشاء حساب جديد"
      subtitle="سجّل للوصول إلى حجوزاتك وفواتيرك ومتابعة أنشطتك الرياضية."
      footer={
        <>
          لديك حساب بالفعل؟{" "}
          <Link href="/auth/sign-in" className="font-semibold text-navy-900 underline">
            تسجيل الدخول
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
