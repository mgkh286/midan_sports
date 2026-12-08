import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listAllActiveTrainers } from "@/server/repositories/catalog-repository";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "المدربون",
  description: "تعرّف على مدربينا المعتمدين في قطر وخبراتهم الرياضية.",
};

export default async function TrainersPage() {
  const trainers = await listAllActiveTrainers();

  return (
    <div className="container-page py-10">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">المدربون</h1>
      <p className="mt-1 text-sm text-charcoal-700/70">نخبة من المدربين المعتمدين في مختلف الرياضات داخل دولة قطر.</p>

      <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {trainers.map((t) => (
          <Link
            key={t.id}
            href={`/trainers/${t.slug}`}
            className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-5 text-center shadow-soft hover:shadow-raised"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-surface-muted">
              {t.photoUrl && <Image src={t.photoUrl} alt={t.nameAr} fill className="object-cover" sizes="80px" />}
            </div>
            <div>
              <p className="font-arabic text-sm font-bold text-charcoal-900">{t.nameAr}</p>
              <p className="mt-0.5 text-xs text-charcoal-700/60">{t.sports.map((s) => s.sport.nameAr).join("، ")}</p>
            </div>
            <Badge tone="lime">★ {Number(t.ratingAvg).toFixed(1)}</Badge>
          </Link>
        ))}
      </div>
    </div>
  );
}
