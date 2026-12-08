import type { Metadata } from "next";
import { requireRole } from "@/lib/session";
import { getTrainerByUserId, listReviewsForTrainer } from "@/server/repositories/trainer-repository";

export const metadata: Metadata = { title: "تقييماتي" };

export default async function TrainerReviewsPage() {
  const user = await requireRole("trainer");
  const trainer = await getTrainerByUserId(user.id);
  const reviews = trainer ? await listReviewsForTrainer(trainer.id) : [];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">تقييماتي</h1>
      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-charcoal-700/60">
          لا توجد تقييمات بعد.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-charcoal-900">
                  {r.user.firstName} {r.user.lastName}
                </span>
                <span className="text-lime-600">{"★".repeat(r.rating)}</span>
              </div>
              <p className="mt-1 text-xs text-charcoal-700/60">{r.activity.titleAr}</p>
              <p className="mt-2 text-sm text-charcoal-700/80">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
