import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "./section-header";
import type { Sport } from "@prisma/client";

export function SportsGrid({ sports }: { sports: Sport[] }) {
  return (
    <section className="container-page py-14">
      <SectionHeader eyebrow="ابحث حسب الرياضة" title="الرياضات الأكثر شعبية" viewAllHref="/sports" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {sports.map((sport) => (
          <Link
            key={sport.id}
            href={`/sports/${sport.slug}`}
            className="group relative flex h-28 items-end overflow-hidden rounded-xl border border-border bg-navy-900 p-3 shadow-soft"
          >
            {sport.imageUrl && (
              <Image
                src={sport.imageUrl}
                alt={sport.nameAr}
                fill
                className="object-cover opacity-60 transition-transform duration-300 group-hover:scale-105"
                sizes="200px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 to-transparent" />
            <span className="relative font-arabic text-sm font-bold text-white">{sport.nameAr}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
