import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId, listSessionsForTrainer } from "@/server/repositories/trainer-repository";
import { formatSessionDate, formatSessionTime } from "@/lib/format";

export const metadata: Metadata = { title: "لوحة المدرب" };

export default async function TrainerOverviewPage() {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  const sessions = trainer ? await listSessionsForTrainer(trainer.id) : [];
  const upcoming = sessions.filter((s) => s.startAt >= new Date()).slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">مرحباً، {trainer?.nameAr}</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="إجمالي الجلسات" value={sessions.length} />
        <StatCard label="جلسات قادمة" value={sessions.filter((s) => s.startAt >= new Date()).length} />
        <StatCard label="متوسط التقييم" value={Number(trainer?.ratingAvg ?? 0)} suffix="★" />
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">جلساتك القادمة</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-charcoal-700/60">لا توجد جلسات قادمة.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {upcoming.map((s) => (
              <Link
                key={s.id}
                href={`/trainer/sessions/${s.id}`}
                className="flex items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-surface-muted"
              >
                <div>
                  <p className="font-semibold text-charcoal-900">{s.activity.titleAr}</p>
                  <p className="text-xs text-charcoal-700/60">
                    {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-navy-900">{s._count.bookings} مشترك</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 text-center">
      <p className="font-mono text-2xl font-bold text-navy-900">
        {value}
        {suffix}
      </p>
      <p className="mt-1 text-xs text-charcoal-700/60">{label}</p>
    </div>
  );
}
