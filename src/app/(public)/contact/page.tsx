import type { Metadata } from "next";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "تواصل معنا",
  description: "تواصل مع فريق ميدان لأي استفسار عن الأنشطة الرياضية والحجوزات في قطر.",
};

export default function ContactPage() {
  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-lg">
        <h1 className="text-center font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">تواصل معنا</h1>
        <p className="mt-2 text-center text-sm text-charcoal-700/70">
          يسعدنا تواصلك معنا لأي استفسار حول الحجوزات أو الشراكات أو الدعم الفني.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ContactInfo label="الهاتف" value="+974 4400 1234" />
          <ContactInfo label="البريد الإلكتروني" value="support@midan.qa" />
          <ContactInfo label="الموقع" value="الدوحة، قطر" />
        </div>

        <div className="mt-8 rounded-xl border border-border bg-surface p-6">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

function ContactInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-center">
      <p className="text-xs text-charcoal-700/60">{label}</p>
      <p className="mt-1 text-sm font-semibold text-charcoal-900" dir="ltr">
        {value}
      </p>
    </div>
  );
}
