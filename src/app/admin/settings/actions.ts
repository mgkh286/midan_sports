"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { recordAuditLog } from "@/server/services/audit-service";

const GENERAL_KEYS = [
  "general.platformNameAr",
  "general.platformNameEn",
  "general.currency",
  "general.timezone",
  "general.phoneCountryCode",
] as const;

export async function updateGeneralSettingsAction(formData: FormData) {
  const user = await requireRole("super_admin", "admin");

  for (const key of GENERAL_KEYS) {
    const field = key.split(".")[1]!;
    const value = String(formData.get(field) ?? "");
    if (!value) continue;

    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value, group: "general" },
    });
  }

  await recordAuditLog({
    userId: user.id,
    action: "settings.general_updated",
    entity: "Setting",
    entityId: "general",
    newValues: Object.fromEntries(GENERAL_KEYS.map((k) => [k, String(formData.get(k.split(".")[1]!) ?? "")])),
  });

  revalidatePath("/admin/settings");
}
