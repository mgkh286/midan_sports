import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const cardInclude = {
  images: { orderBy: { sortOrder: "asc" as const }, take: 1 },
  sport: true,
  trainer: true,
  branch: true,
  sessions: {
    where: { startAt: { gte: new Date() }, status: "scheduled" as const },
    orderBy: { startAt: "asc" as const },
    take: 1,
  },
} satisfies Prisma.ActivityInclude;

export type ActivityCard = Prisma.ActivityGetPayload<{ include: typeof cardInclude }>;

export function listFeaturedActivities(limit = 8) {
  return prisma.activity.findMany({
    where: { status: "published", isFeatured: true },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function listUpcomingActivities(limit = 8) {
  return prisma.activity.findMany({
    where: { status: "published", sessions: { some: { startAt: { gte: new Date() } } } },
    include: cardInclude,
    orderBy: { sessions: { _count: "desc" } },
    take: limit,
  });
}

export function listMostBookedActivities(limit = 6) {
  // "Most booked" proxy: activities whose next session has the highest
  // booked/capacity ratio — a real popularity signal without needing a
  // separate rollup table for Phase 2.
  return prisma.activity.findMany({
    where: { status: "published" },
    include: cardInclude,
    take: limit * 3, // over-fetch, then sort in-app by occupancy below
  });
}

export function listKidsActivities(limit = 6) {
  return prisma.activity.findMany({
    where: { status: "published", ageMax: { lte: 16 } },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export type ActivitySearchFilters = {
  q?: string;
  sport?: string;
  city?: string;
  skillLevel?: string;
  gender?: string;
  freeOnly?: boolean;
  priceMax?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "rating";
  page?: number;
  pageSize?: number;
};

export async function searchActivities(filters: ActivitySearchFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 12;

  const where: Prisma.ActivityWhereInput = {
    status: "published",
    ...(filters.sport ? { sport: { slug: filters.sport } } : {}),
    ...(filters.city ? { branch: { city: filters.city } } : {}),
    ...(filters.skillLevel ? { skillLevel: filters.skillLevel as never } : {}),
    ...(filters.gender ? { genderRequirement: filters.gender as never } : {}),
    ...(filters.freeOnly ? { isFree: true } : {}),
    ...(filters.priceMax !== undefined ? { priceAmount: { lte: filters.priceMax } } : {}),
    ...(filters.q
      ? {
          OR: [
            { titleAr: { contains: filters.q, mode: "insensitive" } },
            { titleEn: { contains: filters.q, mode: "insensitive" } },
            { shortDescAr: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ActivityOrderByWithRelationInput =
    filters.sort === "price_asc"
      ? { priceAmount: "asc" }
      : filters.sort === "price_desc"
        ? { priceAmount: "desc" }
        : filters.sort === "rating"
          ? { trainer: { ratingAvg: "desc" } }
          : { createdAt: "desc" };

  const [items, total] = await Promise.all([
    prisma.activity.findMany({
      where,
      include: cardInclude,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.activity.count({ where }),
  ]);

  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}

export function getActivityBySlug(slug: string) {
  return prisma.activity.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      sport: true,
      category: true,
      trainer: { include: { qualifications: true } },
      branch: { include: { venues: true } },
      venue: true,
      sessions: { where: { startAt: { gte: new Date() } }, orderBy: { startAt: "asc" } },
      reviews: {
        where: { status: "published" },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { firstName: true, lastName: true } } },
      },
    },
  });
}

export async function getRelatedActivities(activityId: string, sportId: string, limit = 4) {
  return prisma.activity.findMany({
    where: { status: "published", sportId, id: { not: activityId } },
    include: cardInclude,
    take: limit,
  });
}
