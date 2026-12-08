import { prisma } from "@/lib/prisma";
import { listActiveSports, listActiveBranches, listFeaturedTrainers } from "@/server/repositories/catalog-repository";
import {
  listUpcomingActivities,
  listMostBookedActivities,
  listKidsActivities,
} from "@/server/repositories/activity-repository";
import { Hero } from "@/components/home/hero";
import { SportsGrid } from "@/components/home/sports-grid";
import { ActivityRail } from "@/components/home/activity-rail";
import { TrainersSection } from "@/components/home/trainers-section";
import { BranchesSection } from "@/components/home/branches-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { Testimonials } from "@/components/home/testimonials";
import { Stats } from "@/components/home/stats";
import { CTA } from "@/components/home/cta";

export const revalidate = 60;

export default async function HomePage() {
  const [sports, branches, trainers, upcoming, mostBookedRaw, kids, reviews, counts] = await Promise.all([
    listActiveSports(),
    listActiveBranches(),
    listFeaturedTrainers(4),
    listUpcomingActivities(8),
    listMostBookedActivities(6),
    listKidsActivities(4),
    prisma.review.findMany({
      where: { status: "published" },
      include: { user: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    Promise.all([
      prisma.activity.count({ where: { status: "published" } }),
      prisma.trainer.count({ where: { status: "active" } }),
      prisma.user.count(),
      prisma.sport.count({ where: { isActive: true } }),
    ]),
  ]);

  const mostBooked = mostBookedRaw
    .filter((a) => a.sessions[0])
    .sort((a, b) => {
      const ratioA = a.sessions[0]!.bookedSeats / a.sessions[0]!.capacity;
      const ratioB = b.sessions[0]!.bookedSeats / b.sessions[0]!.capacity;
      return ratioB - ratioA;
    })
    .slice(0, 6);

  const [activitiesCount, trainersCount, membersCount, sportsCount] = counts;

  return (
    <>
      <Hero />
      <SportsGrid sports={sports} />
      <ActivityRail eyebrow="لا تفوّتها" title="دورات قادمة" viewAllHref="/activities" activities={upcoming} />
      <ActivityRail
        eyebrow="الأكثر إقبالاً"
        title="الأكثر تسجيلاً"
        viewAllHref="/activities?sort=rating"
        activities={mostBooked}
      />
      <ActivityRail
        eyebrow="للعائلة"
        title="أنشطة رياضية للأطفال"
        viewAllHref="/activities?ageMax=16"
        activities={kids}
        tone="warm"
      />
      <TrainersSection trainers={trainers} />
      <BranchesSection branches={branches} />
      <HowItWorks />
      <Testimonials reviews={reviews} />
      <Stats stats={{ activities: activitiesCount, trainers: trainersCount, members: membersCount, sports: sportsCount }} />
      <CTA />
    </>
  );
}
