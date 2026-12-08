import { Select } from "@/components/ui/field";
import type { Sport } from "@prisma/client";

const cities = ["الدوحة", "الريان", "لوسيل", "الوكرة", "الخور"] as const;
const skillLevels = [
  { value: "", label: "كل المستويات" },
  { value: "beginner", label: "مبتدئ" },
  { value: "intermediate", label: "متوسط" },
  { value: "advanced", label: "متقدم" },
] as const;

export function FiltersForm({
  sports,
  current,
}: {
  sports: Sport[];
  current: { q?: string; sport?: string; city?: string; skillLevel?: string; freeOnly?: string; sort?: string };
}) {
  return (
    <form method="GET" action="/activities" className="flex flex-col gap-5">
      <input type="hidden" name="q" value={current.q ?? ""} />

      <div>
        <label htmlFor="sport" className="mb-1.5 block text-sm font-semibold text-charcoal-900">
          الرياضة
        </label>
        <Select id="sport" name="sport" defaultValue={current.sport ?? ""}>
          <option value="">كل الرياضات</option>
          {sports.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.nameAr}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor="city" className="mb-1.5 block text-sm font-semibold text-charcoal-900">
          المدينة
        </label>
        <Select id="city" name="city" defaultValue={current.city ?? ""}>
          <option value="">كل المدن</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label htmlFor="skillLevel" className="mb-1.5 block text-sm font-semibold text-charcoal-900">
          المستوى
        </label>
        <Select id="skillLevel" name="skillLevel" defaultValue={current.skillLevel ?? ""}>
          {skillLevels.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-charcoal-900">
        <input type="checkbox" name="freeOnly" value="1" defaultChecked={current.freeOnly === "1"} />
        الأنشطة المجانية فقط
      </label>

      <div>
        <label htmlFor="sort" className="mb-1.5 block text-sm font-semibold text-charcoal-900">
          الترتيب حسب
        </label>
        <Select id="sort" name="sort" defaultValue={current.sort ?? "newest"}>
          <option value="newest">الأحدث</option>
          <option value="price_asc">الأقل سعراً</option>
          <option value="price_desc">الأعلى سعراً</option>
          <option value="rating">الأعلى تقييماً</option>
        </Select>
      </div>

      <button
        type="submit"
        className="h-11 rounded-md bg-navy-900 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
      >
        تطبيق الفلاتر
      </button>
      <a href="/activities" className="text-center text-xs font-medium text-charcoal-700/60 hover:underline">
        إعادة تعيين الكل
      </a>
    </form>
  );
}
