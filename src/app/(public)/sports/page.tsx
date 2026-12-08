import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listActiveSports } from "@/server/repositories/catalog-repository";

export const metadata: Metadata = {
  title: "الرياضات",
  description: "تصفح جميع الرياضات المتاحة على ميدان في قطر — كرة القدم، السباحة، البادل، اليوغا، وأكثر.",
};

export default async function SportsPage() {
  const sports = await listActiveSports();

  return (
    <div className="container-page py-10">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">الرياضات</h1>
      <p className="mt-1 text-sm text-charcoal-700/70">اختر رياضة لاستعراض جميع الدورات والأنشطة المتاحة لها.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {sports.map((sport) => (
          <Link
            key={sport.id}
            href={`/sports/${sport.slug}`}
            className="group relative flex h-36 items-end overflow-hidden rounded-xl border border-border bg-navy-900 p-4 shadow-soft"
          >
            {sport.imageUrl && (
              <Image
                src={sport.imageUrl}
                alt={sport.nameAr}
                fill
                className="object-cover opacity-60 transition-transform duration-300 group-hover:scale-105"
                sizes="220px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 to-transparent" />
            <span className="relative font-arabic text-base font-bold text-white">{sport.nameAr}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
