import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId, getSessionForTrainer } from "@/server/repositories/trainer-repository";
import { formatSessionDate, formatSessionTime } from "@/lib/format";
import { AttendanceSelect } from "@/components/trainer/attendance-select";

export const metadata: Metadata = { title: "تفاصيل الجلسة" };

export default async function TrainerSessionDetailPage({ params }: { params: { id: string } }) {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  if (!trainer) notFound();

  const session = await getSessionForTrainer(params.id, trainer.id);
  if (!session) notFound();

  const participants = session.bookings.flatMap((b) =>
    b.participants.map((p) => ({ ...p, bookingUser: b.user, bookingNumber: b.bookingNumber })),
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">{session.activity.titleAr}</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">
          {formatSessionDate(session.startAt)} · {formatSessionTime(session.startAt)} · {session.venue?.nameAr ?? ""}
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-arabic text-lg font-bold text-charcoal-900">المشتركون والحضور</h2>
          <span className="text-sm text-charcoal-700/60">{participants.length} مشترك</span>
        </div>

        {participants.length === 0 ? (
          <p className="text-sm text-charcoal-700/60">لا يوجد مشتركون في هذه الجلسة بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-start text-xs text-charcoal-700/60">
                  <th className="pb-2 text-start font-normal">الاسم</th>
                  <th className="pb-2 text-start font-normal">رقم الحجز</th>
                  <th className="pb-2 text-start font-normal">الحضور</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p) => (
                  <tr key={p.id} className="border-b border-border/60">
                    <td className="py-3 font-semibold text-charcoal-900">{p.fullName}</td>
                    <td className="py-3 text-charcoal-700/70">{p.bookingNumber}</td>
                    <td className="py-3">
                      <AttendanceSelect
                        sessionId={session.id}
                        bookingParticipantId={p.id}
                        current={p.attendance[0]?.status ?? null}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
