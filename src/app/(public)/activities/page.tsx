import type { Metadata } from "next";
import { searchActivities } from "@/server/repositories/activity-repository";
import { listActiveSports } from "@/server/repositories/catalog-repository";
import { ActivityCard } from "@/components/activity/activity-card";
import { FiltersForm } from "@/components/activity/filters-form";
import { Pagination } from "@/components/ui/pagination";

export const metadata: Metadata = {
  title: "الأنشطة الرياضية في قطر",
  description: "تصفح جميع الدورات والأنشطة الرياضية المتاحة في الدوحة والريان ولوسيل والوكرة والخور واحجز مكانك.",
};

type SearchParams = Record<string, string | undefined>;

function buildQuery(params: SearchParams, overrides: SearchParams) {
  const merged = { ...params, ...overrides };
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) qs.set(key, value);
  }
  const str = qs.toString();
  return str ? `/activities?${str}` : "/activities";
}

export default async function ActivitiesPage({ searchParams }: { searchParams: SearchParams }) {
  const page = Number(searchParams.page ?? "1") || 1;
  const filters = {
    q: searchParams.q,
    sport: searchParams.sport,
    city: searchParams.city,
    skillLevel: searchParams.skillLevel,
    freeOnly: searchParams.freeOnly === "1",
    sort: searchParams.sort as "newest" | "price_asc" | "price_desc" | "rating" | undefined,
    page,
  };

  const [{ items, total, totalPages }, sports] = await Promise.all([
    searchActivities(filters),
    listActiveSports(),
  ]);

  return (
    <div className="container-page py-10">
      <div className="mb-6">
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">الأنشطة الرياضية</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">
          {total} نشاط متاح {searchParams.q && `لبحثك عن "${searchParams.q}"`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-4 text-sm font-bold text-charcoal-900">تصفية النتائج</h2>
            <FiltersForm sports={sports} current={searchParams} />
          </div>
        </aside>

        <details className="rounded-xl border border-border bg-surface p-4 lg:hidden">
          <summary className="cursor-pointer text-sm font-bold text-charcoal-900">تصفية وترتيب النتائج</summary>
          <div className="mt-4">
            <FiltersForm sports={sports} current={searchParams} />
          </div>
        </details>

        <div>
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-20 text-center">
              <p className="text-lg font-bold text-charcoal-900">لا توجد نتائج مطابقة</p>
              <p className="text-sm text-charcoal-700/60">جرّب تعديل الفلاتر أو البحث بكلمات مختلفة.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} buildHref={(p) => buildQuery(searchParams, { page: String(p) })} />
        </div>
      </div>
    </div>
  );
}
