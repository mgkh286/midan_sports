import { prisma } from "@/lib/prisma";

export function listActiveSports() {
  return prisma.sport.findMany({ where: { isActive: true }, orderBy: { nameAr: "asc" } });
}

export function getSportBySlug(slug: string) {
  return prisma.sport.findUnique({ where: { slug } });
}

export function listActiveBranches() {
  return prisma.branch.findMany({
    where: { isActive: true },
    include: { venues: { where: { isActive: true } } },
    orderBy: { nameAr: "asc" },
  });
}

export function getBranchBySlug(slug: string) {
  return prisma.branch.findUnique({
    where: { slug },
    include: { venues: { where: { isActive: true } } },
  });
}

export function listAllActiveTrainers() {
  return prisma.trainer.findMany({
    where: { status: "active" },
    include: { sports: { include: { sport: true } } },
    orderBy: { nameAr: "asc" },
  });
}

export function listFeaturedTrainers(limit = 4) {
  return prisma.trainer.findMany({
    where: { status: "active" },
    include: { sports: { include: { sport: true } } },
    orderBy: { ratingAvg: "desc" },
    take: limit,
  });
}

export function getTrainerBySlug(slug: string) {
  return prisma.trainer.findUnique({
    where: { slug },
    include: {
      sports: { include: { sport: true } },
      qualifications: true,
      activities: {
        where: { status: "published" },
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          sport: true,
          sessions: { where: { startAt: { gte: new Date() } }, orderBy: { startAt: "asc" }, take: 1 },
        },
      },
    },
  });
}
