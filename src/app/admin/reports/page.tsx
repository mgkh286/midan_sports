import type { Metadata } from "next";
import { getFinancialReport } from "@/server/repositories/reports-repository";
import { listActiveSports } from "@/server/repositories/catalog-repository";
import { formatPrice, formatSessionDate } from "@/lib/format";

export const metadata: Metadata = { title: "التقارير المالية" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { from?: string; to?: string; sportId?: string };
}) {
  const [report, sports] = await Promise.all([getFinancialReport(searchParams), listActiveSports()]);

  const exportQs = new URLSearchParams(searchParams as Record<string, string>).toString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">التقارير المالية</h1>
        <a
          href={`/api/admin/reports/export?${exportQs}`}
          className="rounded-md border border-border px-4 py-2 text-sm font-semibold text-charcoal-700 hover:bg-surface-muted"
        >
          تصدير CSV
        </a>
      </div>

      <form method="GET" className="flex flex-wrap gap-3">
        <input type="date" name="from" defaultValue={searchParams.from} className="h-10 rounded-md border border-border px-3 text-sm" />
        <input type="date" name="to" defaultValue={searchParams.to} className="h-10 rounded-md border border-border px-3 text-sm" />
        <select name="sportId" defaultValue={searchParams.sportId ?? ""} className="h-10 rounded-md border border-border px-3 text-sm">
          <option value="">كل الرياضات</option>
          {sports.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameAr}
            </option>
          ))}
        </select>
        <button type="submit" className="h-10 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white">
          تطبيق
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric label="الإيرادات الإجمالية" value={formatPrice(String(report.grossRevenue), false)} />
        <Metric label="إجمالي الخصومات" value={formatPrice(String(report.totalDiscount), false)} />
        <Metric label="صافي الإيرادات" value={formatPrice(String(report.netRevenue), false)} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs text-charcoal-700/60">
              <th className="p-3 text-start font-normal">التاريخ</th>
              <th className="p-3 text-start font-normal">النشاط</th>
              <th className="p-3 text-start font-normal">الرياضة</th>
              <th className="p-3 text-start font-normal">المبلغ</th>
            </tr>
          </thead>
          <tbody>
            {report.bookings.map((b) => (
              <tr key={b.id} className="border-b border-border/60">
                <td className="p-3 text-charcoal-700/70">{formatSessionDate(b.createdAt)}</td>
                <td className="p-3 font-semibold text-charcoal-900">{b.activity.titleAr}</td>
                <td className="p-3 text-charcoal-700/70">{b.activity.sport.nameAr}</td>
                <td className="p-3 font-mono text-charcoal-900">{formatPrice(b.totalAmount.toString(), false)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {report.bookings.length === 0 && <p className="p-6 text-center text-sm text-charcoal-700/60">لا توجد بيانات ضمن هذا النطاق.</p>}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="font-mono text-xl font-bold text-navy-900">{value}</p>
      <p className="mt-1 text-xs text-charcoal-700/60">{label}</p>
    </div>
  );
}
