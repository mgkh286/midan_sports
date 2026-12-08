import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { markAllReadAction, markOneReadAction } from "./actions";

export const metadata: Metadata = { title: "الإشعارات" };

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">الإشعارات</h1>
        {unreadCount > 0 && (
          <form action={markAllReadAction}>
            <Button type="submit" variant="outline" size="sm">
              تعليم الكل كمقروء
            </Button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-12 text-center text-sm text-charcoal-700/60">
          لا توجد إشعارات بعد.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <form
              key={n.id}
              action={markOneReadAction}
              className={`flex items-start justify-between gap-4 rounded-lg border p-4 text-sm ${
                n.isRead ? "border-border bg-surface" : "border-lime-500/40 bg-lime-500/5"
              }`}
            >
              <input type="hidden" name="id" value={n.id} />
              <div>
                <p className="font-semibold text-charcoal-900">{n.titleAr}</p>
                <p className="mt-1 text-charcoal-700/70">{n.bodyAr}</p>
                <p className="mt-2 text-xs text-charcoal-700/40">
                  {n.createdAt.toLocaleString("ar-QA", { timeZone: "Asia/Qatar" })}
                </p>
              </div>
              {!n.isRead && (
                <button type="submit" className="shrink-0 text-xs font-semibold text-navy-900 hover:underline">
                  تعليم كمقروء
                </button>
              )}
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
