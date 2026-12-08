import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTrainerBySlug } from "@/server/repositories/catalog-repository";
import { Badge } from "@/components/ui/badge";
import { ActivityCard } from "@/components/activity/activity-card";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const trainer = await getTrainerBySlug(params.slug);
  if (!trainer) return {};
  return { title: trainer.nameAr, description: trainer.bioAr ?? undefined };
}

export default async function TrainerProfilePage({ params }: { params: { slug: string } }) {
  const trainer = await getTrainerBySlug(params.slug);
  if (!trainer) notFound();

  return (
    <div className="container-page py-10">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center sm:flex-row sm:items-start sm:text-start">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full bg-surface-muted">
          {trainer.photoUrl && <Image src={trainer.photoUrl} alt={trainer.nameAr} fill className="object-cover" sizes="112px" />}
        </div>
        <div>
          <h1 className="font-arabic text-2xl font-bold text-charcoal-900">{trainer.nameAr}</h1>
          <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
            {trainer.sports.map((s) => (
              <Badge key={s.sportId} tone="maroon">
                {s.sport.nameAr}
              </Badge>
            ))}
            <Badge tone="lime">★ {Number(trainer.ratingAvg).toFixed(1)} ({trainer.ratingCount} تقييم)</Badge>
            <Badge tone="navy">{trainer.yearsExperience} سنوات خبرة</Badge>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal-700">{trainer.bioAr}</p>
          {trainer.qualifications.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {trainer.qualifications.map((q) => (
                <Badge key={q.id} tone="navy">
                  {q.titleAr}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="mb-5 font-arabic text-xl font-bold text-charcoal-900">دورات المدرب</h2>
        {trainer.activities.length === 0 ? (
          <p className="text-sm text-charcoal-700/60">لا توجد دورات منشورة حالياً.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trainer.activities.map((a) => (
              <ActivityCard key={a.id} activity={{ ...a, trainer, branch: null }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
