import { prisma } from "@/lib/prisma";

export async function getDashboardKpis() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const [revenueAgg, bookingsCount, bookingsToday, usersCount, trainersCount, activeActivities, sessionsAgg] =
    await Promise.all([
      prisma.payment.aggregate({ where: { status: "paid", createdAt: { gte: startOfMonth } }, _sum: { amount: true } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { createdAt: { gte: startOfDay, lt: endOfDay } } }),
      prisma.user.count(),
      prisma.trainer.count({ where: { status: "active" } }),
      prisma.activity.count({ where: { status: "published" } }),
      prisma.session.aggregate({ _sum: { capacity: true, bookedSeats: true } }),
    ]);

  const capacity = sessionsAgg._sum.capacity ?? 0;
  const booked = sessionsAgg._sum.bookedSeats ?? 0;
  const occupancyRate = capacity > 0 ? Math.round((booked / capacity) * 100) : 0;

  return {
    revenueThisMonth: Number(revenueAgg._sum.amount ?? 0),
    totalBookings: bookingsCount,
    bookingsToday,
    totalUsers: usersCount,
    activeTrainers: trainersCount,
    activeActivities,
    occupancyRate,
  };
}

export async function getRevenueByDay(days = 14) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const payments = await prisma.payment.findMany({
    where: { status: "paid", createdAt: { gte: since } },
    select: { amount: true, createdAt: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const p of payments) {
    const key = p.createdAt.toISOString().slice(0, 10);
    buckets.set(key, (buckets.get(key) ?? 0) + Number(p.amount));
  }
  return Array.from(buckets.entries()).map(([date, amount]) => ({ date, amount }));
}

export function listRecentBookings(limit = 8) {
  return prisma.booking.findMany({
    include: { user: { select: { firstName: true, lastName: true } }, activity: { select: { titleAr: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export function listUpcomingSessionsAdmin(limit = 6) {
  return prisma.session.findMany({
    where: { startAt: { gte: new Date() }, status: "scheduled" },
    include: { activity: { select: { titleAr: true } }, trainer: { select: { nameAr: true } } },
    orderBy: { startAt: "asc" },
    take: limit,
  });
}

export function listPopularSports(limit = 5) {
  return prisma.sport.findMany({
    include: { _count: { select: { activities: true } } },
    orderBy: { activities: { _count: "desc" } },
    take: limit,
  });
}

// ── Activities (admin CRUD) ─────────────────────────────────────────────

export function listActivitiesAdmin(params: { q?: string; status?: string } = {}) {
  return prisma.activity.findMany({
    where: {
      ...(params.status ? { status: params.status as never } : {}),
      ...(params.q ? { titleAr: { contains: params.q, mode: "insensitive" } } : {}),
    },
    include: { sport: true, trainer: true, branch: true, _count: { select: { sessions: true, bookings: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export function getActivityForAdmin(id: string) {
  return prisma.activity.findUnique({
    where: { id },
    include: { sessions: { orderBy: { startAt: "asc" } }, images: true },
  });
}

// ── Bookings ─────────────────────────────────────────────────────────────

export function listBookingsAdmin(params: { status?: string } = {}) {
  return prisma.booking.findMany({
    where: params.status ? { status: params.status as never } : {},
    include: { user: { select: { firstName: true, lastName: true, email: true } }, activity: { select: { titleAr: true } }, session: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

// ── Users ────────────────────────────────────────────────────────────────

export function listUsersAdmin(q?: string) {
  return prisma.user.findMany({
    where: q
      ? { OR: [{ firstName: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] }
      : {},
    include: { roles: { include: { role: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export function listAllTrainersAdmin() {
  return prisma.trainer.findMany({ orderBy: { nameAr: "asc" } });
}

// ── Audit logs ───────────────────────────────────────────────────────────

export function listAuditLogs(limit = 100) {
  return prisma.auditLog.findMany({
    include: { user: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
