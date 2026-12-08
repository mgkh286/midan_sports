import { LinkButton } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="container-page pb-20">
      <div className="relative overflow-hidden rounded-2xl bg-lime-500 px-8 py-14 text-center">
        <h2 className="mx-auto max-w-xl font-arabic text-2xl font-bold text-navy-900 md:text-3xl">
          جاهز تبدأ رحلتك الرياضية في قطر؟
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-900/70">
          انضم إلى آلاف المستخدمين الذين يحجزون أنشطتهم الرياضية عبر ميدان كل أسبوع.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <LinkButton href="/auth/sign-up" variant="secondary">
            أنشئ حسابك مجاناً
          </LinkButton>
          <LinkButton href="/activities" variant="outline" className="border-navy-900/20 bg-transparent text-navy-900">
            استعرض الدورات
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
