import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getActivityBySlug, getRelatedActivities } from "@/server/repositories/activity-repository";
import { getCurrentSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { ActivityCard } from "@/components/activity/activity-card";
import { BookingWidget } from "@/components/activity/booking-widget";
import { formatPrice, formatSessionDate, formatSessionTime, seatsLeft } from "@/lib/format";

const skillLevelLabels: Record<string, string> = {
  beginner: "مبتدئ",
  intermediate: "متوسط",
  advanced: "متقدم",
  all_levels: "جميع المستويات",
};

const genderLabels: Record<string, string> = {
  any: "للجميع",
  male_only: "للرجال فقط",
  female_only: "للسيدات فقط",
};

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const activity = await getActivityBySlug(params.slug);
  if (!activity) return {};
  return {
    title: activity.titleAr,
    description: activity.shortDescAr,
    openGraph: {
      title: activity.titleAr,
      description: activity.shortDescAr,
      images: activity.images[0] ? [activity.images[0].url] : [],
    },
  };
}

export default async function ActivityDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { waitlisted?: string };
}) {
  const [activity, session] = await Promise.all([getActivityBySlug(params.slug), getCurrentSession()]);
  if (!activity) notFound();

  const related = await getRelatedActivities(activity.id, activity.sportId);
  const heroImage = activity.images[0];
  const avgRating =
    activity.reviews.length > 0
      ? activity.reviews.reduce((sum, r) => sum + r.rating, 0) / activity.reviews.length
      : null;

  return (
    <div className="pb-24 lg:pb-10">
      <div className="relative h-64 w-full overflow-hidden bg-navy-900 sm:h-80 lg:h-[420px]">
        {heroImage && (
          <Image src={heroImage.url} alt={heroImage.altAr} fill priority className="object-cover" sizes="100vw" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-navy-900/10 to-transparent" />
      </div>

      <div className="container-page -mt-16 relative grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
            {searchParams.waitlisted === "1" && (
              <p className="mb-4 rounded-md bg-success/10 px-3 py-2 text-sm font-medium text-success">
                تمت إضافتك إلى قائمة الانتظار — سنُشعرك فور توفر مقعد.
              </p>
            )}

            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="maroon">{activity.sport.nameAr}</Badge>
              {activity.isFree && <Badge tone="lime">مجاني</Badge>}
              <Badge tone="navy">{genderLabels[activity.genderRequirement]}</Badge>
            </div>
            <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">{activity.titleAr}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-charcoal-700/70">
              {avgRating && (
                <span className="flex items-center gap-1 font-semibold text-charcoal-900">
                  ★ {avgRating.toFixed(1)} <span className="font-normal text-charcoal-700/60">({activity.reviews.length} تقييم)</span>
                </span>
              )}
              <span>{activity.branch?.nameAr}</span>
              <span>{activity.branch?.city}</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-charcoal-700">{activity.fullDescAr}</p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <InfoTile label="الفئة العمرية" value={activity.ageMin && activity.ageMax ? `${activity.ageMin}–${activity.ageMax} سنة` : "لجميع الأعمار"} />
              <InfoTile label="المستوى" value={skillLevelLabels[activity.skillLevel] ?? activity.skillLevel} />
              <InfoTile label="عدد الجلسات" value={`${activity.sessions.length || 1} جلسة`} />
              <InfoTile label="السعر" value={formatPrice(activity.priceAmount.toString(), activity.isFree)} />
            </div>

            {(activity.requirementsAr || activity.equipmentAr) && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activity.requirementsAr && (
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-charcoal-900">المتطلبات</h3>
                    <p className="text-sm text-charcoal-700/80">{activity.requirementsAr}</p>
                  </div>
                )}
                {activity.equipmentAr && (
                  <div>
                    <h3 className="mb-1 text-sm font-bold text-charcoal-900">ما يجب إحضاره</h3>
                    <p className="text-sm text-charcoal-700/80">{activity.equipmentAr}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {activity.trainer && (
            <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
              <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">المدرب</h2>
              <div className="flex items-start gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-surface-muted">
                  {activity.trainer.photoUrl && (
                    <Image src={activity.trainer.photoUrl} alt={activity.trainer.nameAr} fill className="object-cover" sizes="64px" />
                  )}
                </div>
                <div>
                  <Link href={`/trainers/${activity.trainer.slug}`} className="font-arabic text-base font-bold text-navy-900 hover:underline">
                    {activity.trainer.nameAr}
                  </Link>
                  <p className="mt-1 text-sm text-charcoal-700/70">{activity.trainer.bioAr}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activity.trainer.qualifications.map((q) => (
                      <Badge key={q.id} tone="navy">
                        {q.titleAr}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
            <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">الجدول والمواعيد</h2>
            <div className="flex flex-col gap-2">
              {activity.sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                  <span>
                    {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)} – {formatSessionTime(s.endAt)}
                  </span>
                  <span className="text-charcoal-700/60">{seatsLeft(s.capacity, s.bookedSeats)} مقعد متبقٍ</span>
                </div>
              ))}
            </div>
            {activity.cancellationPolicyAr && (
              <p className="mt-4 text-xs text-charcoal-700/60">سياسة الإلغاء: {activity.cancellationPolicyAr}</p>
            )}
          </div>

          {activity.reviews.length > 0 && (
            <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-soft sm:p-8">
              <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">تقييمات المشتركين</h2>
              <div className="flex flex-col gap-4">
                {activity.reviews.map((r) => (
                  <div key={r.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-sm font-bold text-charcoal-900">
                        {r.user.firstName} {r.user.lastName}
                      </span>
                      <span className="text-xs text-lime-600">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-charcoal-700/80">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit" id="booking-widget">
          <BookingWidget
            activityId={activity.id}
            activitySlug={activity.slug}
            sessions={activity.sessions}
            price={activity.priceAmount.toString()}
            isFree={activity.isFree}
            requiresHealthInfo={activity.requiresHealthInfo}
            maxParticipants={activity.maxParticipantsPerBooking}
            isAuthenticated={!!session?.user}
          />
        </div>
      </div>

      {related.length > 0 && (
        <div className="container-page mt-14">
          <h2 className="mb-5 font-arabic text-xl font-bold text-charcoal-900">أنشطة مشابهة</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        </div>
      )}

      {/* Sticky mobile booking bar */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface p-3 shadow-raised lg:hidden">
        <a
          href="#booking-widget"
          className="flex h-12 items-center justify-between rounded-md bg-lime-500 px-5 text-sm font-bold text-navy-900"
        >
          <span>{formatPrice(activity.priceAmount.toString(), activity.isFree)}</span>
          <span>{activity.isFree ? "سجّل مجاناً ←" : "احجز الآن ←"}</span>
        </a>
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-surface-muted p-3 text-center">
      <p className="text-xs text-charcoal-700/60">{label}</p>
      <p className="mt-1 text-sm font-bold text-charcoal-900">{value}</p>
    </div>
  );
}
