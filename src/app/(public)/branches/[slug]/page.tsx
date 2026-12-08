import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBranchBySlug } from "@/server/repositories/catalog-repository";
import { searchActivities } from "@/server/repositories/activity-repository";
import { ActivityCard } from "@/components/activity/activity-card";
import { Badge } from "@/components/ui/badge";

const venueTypeLabels: Record<string, string> = {
  football_field: "ملعب كرة قدم",
  swimming_pool: "حمام سباحة",
  gym: "صالة رياضية",
  studio: "استوديو",
  tennis_court: "ملعب تنس",
  padel_court: "ملعب بادل",
  hall: "قاعة متعددة الأغراض",
  running_track: "مسار جري",
  other: "منشأة أخرى",
};

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const branch = await getBranchBySlug(params.slug);
  if (!branch) return {};
  return { title: `فرع ${branch.city} — ${branch.nameAr}`, description: `منشآت وأنشطة رياضية في ${branch.nameAr}, ${branch.city}` };
}

export default async function BranchDetailPage({ params }: { params: { slug: string } }) {
  const branch = await getBranchBySlug(params.slug);
  if (!branch) notFound();

  const { items } = await searchActivities({ city: branch.city, pageSize: 12 });

  return (
    <div className="container-page py-10">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">{branch.nameAr}</h1>
      <p className="mt-1 text-sm text-charcoal-700/70">{branch.city}{branch.addressAr ? ` — ${branch.addressAr}` : ""}</p>
      {branch.phone && <p className="mt-1 text-sm text-charcoal-700/70" dir="ltr">{branch.phone}</p>}

      {branch.venues.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-sm font-bold text-charcoal-900">المنشآت الرياضية</h2>
          <div className="flex flex-wrap gap-2">
            {branch.venues.map((v) => (
              <Badge key={v.id} tone="navy">
                {v.nameAr} · {venueTypeLabels[v.type] ?? v.type}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-5 font-arabic text-xl font-bold text-charcoal-900">الأنشطة في هذا الفرع</h2>
        {items.length === 0 ? (
          <p className="text-sm text-charcoal-700/60">لا توجد أنشطة منشورة حالياً في هذا الفرع.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
