import { SectionHeader } from "./section-header";
import { ActivityCard } from "@/components/activity/activity-card";
import type { ActivityCard as ActivityCardData } from "@/server/repositories/activity-repository";

export function ActivityRail({
  eyebrow,
  title,
  viewAllHref,
  activities,
  tone,
}: {
  eyebrow?: string;
  title: string;
  viewAllHref?: string;
  activities: ActivityCardData[];
  tone?: "default" | "warm";
}) {
  if (activities.length === 0) return null;

  return (
    <section className={tone === "warm" ? "bg-maroon-500/5 py-14" : "py-14"}>
      <div className="container-page">
        <SectionHeader eyebrow={eyebrow} title={title} viewAllHref={viewAllHref} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      </div>
    </section>
  );
}
