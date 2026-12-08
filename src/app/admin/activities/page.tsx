import Link from "next/link";
import type { Metadata } from "next";
import { listActivitiesAdmin } from "@/server/repositories/admin-repository";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "إدارة الأنشطة" };

const statusLabels = { draft: "مسودة", published: "منشور", archived: "مؤرشف" } as const;
const statusTone = { draft: "warning", published: "success", archived: "navy" } as const;

export default async function AdminActivitiesPage({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const activities = await listActivitiesAdmin(searchParams);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">إدارة الأنشطة</h1>
        <LinkButton href="/admin/activities/new">+ نشاط جديد</LinkButton>
      </div>

      <form method="GET" className="flex gap-3">
        <input
          type="search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="بحث بالاسم..."
          className="h-10 flex-1 rounded-md border border-border px-3 text-sm"
        />
        <select name="status" defaultValue={searchParams.status ?? ""} className="h-10 rounded-md border border-border px-3 text-sm">
          <option value="">كل الحالات</option>
          <option value="draft">مسودة</option>
          <option value="published">منشور</option>
          <option value="archived">مؤرشف</option>
        </select>
        <button type="submit" className="h-10 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white">
          بحث
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs text-charcoal-700/60">
              <th className="p-3 text-start font-normal">النشاط</th>
              <th className="p-3 text-start font-normal">الرياضة</th>
              <th className="p-3 text-start font-normal">المدرب</th>
              <th className="p-3 text-start font-normal">السعر</th>
              <th className="p-3 text-start font-normal">الجلسات</th>
              <th className="p-3 text-start font-normal">الحجوزات</th>
              <th className="p-3 text-start font-normal">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((a) => (
              <tr key={a.id} className="border-b border-border/60 hover:bg-surface-muted">
                <td className="p-3">
                  <Link href={`/admin/activities/${a.id}`} className="font-semibold text-navy-900 hover:underline">
                    {a.titleAr}
                  </Link>
                </td>
                <td className="p-3 text-charcoal-700/70">{a.sport.nameAr}</td>
                <td className="p-3 text-charcoal-700/70">{a.trainer?.nameAr ?? "-"}</td>
                <td className="p-3 font-mono text-charcoal-900">{formatPrice(a.priceAmount.toString(), a.isFree)}</td>
                <td className="p-3 text-charcoal-700/70">{a._count.sessions}</td>
                <td className="p-3 text-charcoal-700/70">{a._count.bookings}</td>
                <td className="p-3">
                  <Badge tone={statusTone[a.status]}>{statusLabels[a.status]}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
