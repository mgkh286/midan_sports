import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "تقييماتي" };

export default async function MyReviewsPage() {
  const user = await requireUser();
  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    include: { activity: { select: { titleAr: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">تقييماتي</h1>
      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-12 text-center text-sm text-charcoal-700/60">
          لم تقم بتقييم أي نشاط بعد. تظهر هنا تقييماتك بعد اكتمال حجوزاتك.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-charcoal-900">{r.activity.titleAr}</span>
                <Badge tone={r.status === "published" ? "success" : "warning"}>
                  {r.status === "published" ? "منشور" : "بانتظار المراجعة"}
                </Badge>
              </div>
              <p className="mt-1 text-lime-600">{"★".repeat(r.rating)}</p>
              <p className="mt-2 text-sm text-charcoal-700/80">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
