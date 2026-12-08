import Link from "next/link";
import { LogoMark } from "@/components/ui/logo-mark";

const columns = [
  {
    title: "الرياضات",
    links: [
      { href: "/sports/football", label: "كرة القدم" },
      { href: "/sports/swimming", label: "السباحة" },
      { href: "/sports/padel", label: "البادل" },
      { href: "/sports/yoga", label: "اليوغا" },
    ],
  },
  {
    title: "الدعم",
    links: [
      { href: "/faq", label: "الأسئلة الشائعة" },
      { href: "/contact", label: "تواصل معنا" },
      { href: "/cancellation-policy", label: "سياسة الإلغاء" },
      { href: "/refund-policy", label: "سياسة الاسترداد" },
    ],
  },
  {
    title: "الشركة",
    links: [
      { href: "/about", label: "من نحن" },
      { href: "/privacy-policy", label: "سياسة الخصوصية" },
      { href: "/terms", label: "الشروط والأحكام" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-navy-900 text-white/80">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <LogoMark className="h-8 w-8" />
            <span className="font-arabic text-lg font-bold text-white">ميدان</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-white/60">
            منصة قطرية لحجز الدورات والأنشطة الرياضية — الدوحة، الريان، لوسيل، الوكرة، والخور.
          </p>
          <div className="flex gap-3 pt-2">
            {["twitter", "instagram", "whatsapp"].map((s) => (
              <span
                key={s}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-xs text-white/60"
              >
                {s.charAt(0).toUpperCase()}
              </span>
            ))}
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-bold text-white">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-white/60 hover:text-lime-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} ميدان — MIDAN Sports. جميع الحقوق محفوظة.</p>
          <p>دولة قطر · QAR</p>
        </div>
      </div>
    </footer>
  );
}
