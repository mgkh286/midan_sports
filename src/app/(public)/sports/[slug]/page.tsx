import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSportBySlug } from "@/server/repositories/catalog-repository";
import { searchActivities } from "@/server/repositories/activity-repository";
import { ActivityCard } from "@/components/activity/activity-card";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const sport = await getSportBySlug(params.slug);
  if (!sport) return {};
  return {
    title: `دورات ${sport.nameAr}`,
    description: `احجز دورات وأنشطة ${sport.nameAr} في قطر مع مدربين معتمدين.`,
  };
}

export default async function SportDetailPage({ params }: { params: { slug: string } }) {
  const sport = await getSportBySlug(params.slug);
  if (!sport) notFound();

  const { items } = await searchActivities({ sport: sport.slug, pageSize: 24 });

  return (
    <div className="container-page py-10">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">دورات {sport.nameAr}</h1>
      <p className="mt-1 text-sm text-charcoal-700/70">{items.length} نشاط متاح</p>

      {items.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-border py-16 text-center text-sm text-charcoal-700/60">
          لا توجد أنشطة منشورة لهذه الرياضة حالياً.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </div>
      )}
    </div>
  );
}
