import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

/**
 * Every sensitive admin write (price change, refund, capacity change,
 * status change, ...) is logged here — see docs/ARCHITECTURE.md §8/§44.
 * Called from admin server actions, never from the client.
 */
export async function recordAuditLog(input: {
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  oldValues?: Prisma.InputJsonValue;
  newValues?: Prisma.InputJsonValue;
}) {
  await prisma.auditLog.create({
    data: {
      userId: input.userId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      oldValues: input.oldValues,
      newValues: input.newValues,
    },
  });
}
