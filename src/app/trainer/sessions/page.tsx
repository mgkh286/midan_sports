import Link from "next/link";
import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId, listSessionsForTrainer } from "@/server/repositories/trainer-repository";
import { Badge } from "@/components/ui/badge";
import { formatSessionDate, formatSessionTime } from "@/lib/format";

export const metadata: Metadata = { title: "جلساتي" };

const statusLabels = { scheduled: "قادمة", completed: "منتهية", cancelled: "ملغاة" } as const;
const statusTone = { scheduled: "info", completed: "success", cancelled: "error" } as const;

export default async function TrainerSessionsPage() {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  const sessions = trainer ? await listSessionsForTrainer(trainer.id) : [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">جلساتي</h1>
      <div className="flex flex-col gap-3">
        {sessions.map((s) => (
          <Link
            key={s.id}
            href={`/trainer/sessions/${s.id}`}
            className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-soft hover:shadow-raised"
          >
            <div>
              <p className="font-arabic text-sm font-bold text-charcoal-900">{s.activity.titleAr}</p>
              <p className="mt-1 text-xs text-charcoal-700/60">
                {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)} · {s.venue?.nameAr ?? "بدون قاعة محددة"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-charcoal-700">{s._count.bookings} مشترك</span>
              <Badge tone={statusTone[s.status]}>{statusLabels[s.status]}</Badge>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
