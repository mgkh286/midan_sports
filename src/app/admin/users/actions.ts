"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/server/services/audit-service";

export async function toggleUserStatusAction(formData: FormData) {
  const actor = await requireRole("super_admin", "admin");
  const userId = String(formData.get("userId"));
  const nextStatus = String(formData.get("nextStatus")) as "active" | "blocked";

  const before = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  await prisma.user.update({ where: { id: userId }, data: { status: nextStatus } });

  await recordAuditLog({
    userId: actor.id,
    action: "user.status_changed",
    entity: "User",
    entityId: userId,
    oldValues: { status: before.status },
    newValues: { status: nextStatus },
  });

  revalidatePath("/admin/users");
}
