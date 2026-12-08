import Image from "next/image";
import { LinkButton } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-900">
      <Image
        src="https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1920&q=70&auto=format&fit=crop"
        alt="منشأة رياضية حديثة في قطر"
        fill
        priority
        className="object-cover opacity-40"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/70 to-navy-900/30" />

      <div className="container-page relative flex min-h-[560px] flex-col justify-center gap-6 py-20 text-white md:min-h-[640px]">
        <span className="w-fit rounded-full border border-lime-500/40 bg-lime-500/10 px-4 py-1.5 text-xs font-semibold text-lime-400">
          أكثر من 10 رياضات في الدوحة والريان ولوسيل والوكرة والخور
        </span>
        <h1 className="max-w-2xl font-arabic text-4xl font-bold leading-tight md:text-5xl">
          اكتشف رياضتك. احجز مكانك. وابدأ الآن.
        </h1>
        <p className="max-w-xl text-base text-white/70 md:text-lg">
          احجز دورات وأنشطة رياضية معتمدة في أنحاء دولة قطر — لجميع الأعمار والمستويات، مع مدربين محترفين ومواعيد مرنة.
        </p>

        <form action="/activities" method="GET" className="mt-2 flex w-full max-w-xl flex-col gap-2 sm:flex-row">
          <input
            type="search"
            name="q"
            placeholder="ابحث عن رياضة، دورة، أو مدرب..."
            className="h-12 flex-1 rounded-lg border-0 bg-white px-4 text-sm text-charcoal-900 placeholder:text-charcoal-700/50 focus:outline-none focus:ring-2 focus:ring-lime-500"
          />
          <button
            type="submit"
            className="h-12 rounded-lg bg-lime-500 px-6 text-sm font-bold text-navy-900 transition-colors hover:bg-lime-400"
          >
            ابحث الآن
          </button>
        </form>

        <div className="flex flex-wrap gap-3 pt-2">
          <LinkButton href="/activities" variant="primary">
            استكشف الأنشطة
          </LinkButton>
          <LinkButton href="/sports" variant="outline" className="border-white/30 text-white hover:bg-white/10">
            استعرض الرياضات
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
