import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "../auth-shell";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default function SignInPage() {
  return (
    <AuthShell
      title="تسجيل الدخول"
      subtitle="أدخل بياناتك للوصول إلى حسابك في ميدان."
      footer={
        <>
          ليس لديك حساب؟{" "}
          <Link href="/auth/sign-up" className="font-semibold text-navy-900 underline">
            إنشاء حساب جديد
          </Link>
        </>
      }
    >
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthShell>
  );
}
