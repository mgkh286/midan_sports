import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatSessionDate, formatSessionTime, seatsLeft, isNearlyFull } from "@/lib/format";
import type { ActivityCard as ActivityCardData } from "@/server/repositories/activity-repository";

export function ActivityCard({ activity }: { activity: ActivityCardData }) {
  const image = activity.images[0];
  const nextSession = activity.sessions[0];
  const left = nextSession ? seatsLeft(nextSession.capacity, nextSession.bookedSeats) : null;
  const isFull = left === 0;
  const nearlyFull = nextSession ? isNearlyFull(nextSession.capacity, nextSession.bookedSeats) : false;

  return (
    <Link
      href={`/activities/${activity.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-soft transition-shadow hover:shadow-raised"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        {image ? (
          <Image
            src={image.url}
            alt={image.altAr}
            width={image.width}
            height={image.height}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-charcoal-700/50">{activity.sport.nameAr}</div>
        )}
        <div className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
          {activity.isFree && <Badge tone="lime">مجاني</Badge>}
          {isFull && <Badge tone="error">مكتمل العدد</Badge>}
          {!isFull && nearlyFull && <Badge tone="warning">أماكن محدودة</Badge>}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-maroon-600">
          <span>{activity.sport.nameAr}</span>
          <span aria-hidden="true">·</span>
          <span className="text-charcoal-700/70">{activity.branch?.city}</span>
        </div>
        <h3 className="font-arabic text-base font-bold leading-snug text-charcoal-900">{activity.titleAr}</h3>
        <p className="text-xs text-charcoal-700/70">
          {activity.trainer ? `المدرب: ${activity.trainer.nameAr}` : null}
        </p>

        {nextSession && (
          <p className="text-xs text-charcoal-700/70">
            {formatSessionDate(nextSession.startAt)} · {formatSessionTime(nextSession.startAt)}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-mono text-sm font-bold text-navy-900">
            {formatPrice(activity.priceAmount.toString(), activity.isFree)}
          </span>
          {left !== null && !isFull && (
            <span className="text-xs text-charcoal-700/60">{left} مقعد متبقٍ</span>
          )}
        </div>
      </div>
    </Link>
  );
}
