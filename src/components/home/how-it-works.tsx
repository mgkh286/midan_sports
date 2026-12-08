const steps = [
  { n: "01", title: "ابحث عن نشاطك", desc: "تصفح الدورات حسب الرياضة أو المدينة أو الفئة العمرية." },
  { n: "02", title: "اختر الموعد المناسب", desc: "شاهد المقاعد المتاحة والسعر واختر الجلسة التي تناسبك." },
  { n: "03", title: "احجز وادفع بأمان", desc: "أكمل الحجز مجاناً أو ادفع عبر بطاقتك بخطوات بسيطة." },
  { n: "04", title: "احضر واستمتع", desc: "استلم رمز QR الخاص بحجزك وقدّمه عند الحضور." },
] as const;

export function HowItWorks() {
  return (
    <section className="container-page py-14">
      <div className="mb-10 text-center">
        <p className="mb-1 text-xs font-bold uppercase tracking-wide text-maroon-600">خطوات بسيطة</p>
        <h2 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">كيف تعمل المنصة</h2>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div key={step.n} className="relative rounded-xl border border-border bg-surface p-6">
            <span className="font-mono text-3xl font-bold text-lime-500/80">{step.n}</span>
            <h3 className="mt-3 font-arabic text-base font-bold text-charcoal-900">{step.title}</h3>
            <p className="mt-1.5 text-sm text-charcoal-700/70">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
