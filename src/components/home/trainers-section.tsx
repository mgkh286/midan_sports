import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "./section-header";
import { Badge } from "@/components/ui/badge";
import type { Prisma } from "@prisma/client";

type TrainerWithSports = Prisma.TrainerGetPayload<{ include: { sports: { include: { sport: true } } } }>;

export function TrainersSection({ trainers }: { trainers: TrainerWithSports[] }) {
  if (trainers.length === 0) return null;

  return (
    <section className="container-page py-14">
      <SectionHeader eyebrow="نخبة المدربين" title="مدربون مميزون" viewAllHref="/trainers" />
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {trainers.map((trainer) => (
          <Link
            key={trainer.id}
            href={`/trainers/${trainer.slug}`}
            className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-5 text-center shadow-soft transition-shadow hover:shadow-raised"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full bg-surface-muted">
              {trainer.photoUrl && (
                <Image src={trainer.photoUrl} alt={trainer.nameAr} fill className="object-cover" sizes="80px" />
              )}
            </div>
            <div>
              <p className="font-arabic text-sm font-bold text-charcoal-900">{trainer.nameAr}</p>
              <p className="mt-0.5 text-xs text-charcoal-700/60">{trainer.sports[0]?.sport.nameAr}</p>
            </div>
            <Badge tone="lime">★ {Number(trainer.ratingAvg).toFixed(1)}</Badge>
          </Link>
        ))}
      </div>
    </section>
  );
}
