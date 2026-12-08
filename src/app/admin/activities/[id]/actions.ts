"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { activityFormSchema, sessionFormSchema } from "@/server/validation/activity";
import { updateActivity, setActivityStatus, addSession, deleteSession } from "@/server/services/activity-admin-service";
import type { ActivityFormState } from "@/components/admin/activity-form";
import type { ActivityStatus } from "@prisma/client";

export async function updateActivityAction(_prev: ActivityFormState, formData: FormData): Promise<ActivityFormState> {
  const user = await requireRole("super_admin", "admin", "manager");
  const id = String(formData.get("id"));
  const parsed = activityFormSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  try {
    await updateActivity(id, parsed.data, user.id);
  } catch (err) {
    console.error("update activity failed", err);
    return { ok: false, error: "تعذر حفظ التعديلات" };
  }

  revalidatePath(`/admin/activities/${id}`);
  return { ok: true };
}

export async function setStatusAction(formData: FormData) {
  const user = await requireRole("super_admin", "admin", "manager");
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as ActivityStatus;
  await setActivityStatus(id, status, user.id);
  revalidatePath(`/admin/activities/${id}`);
  revalidatePath("/admin/activities");
}

export async function addSessionAction(formData: FormData) {
  const user = await requireRole("super_admin", "admin", "manager");
  const parsed = sessionFormSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  await addSession(parsed.data, user.id);
  revalidatePath(`/admin/activities/${parsed.data.activityId}`);
}

export async function deleteSessionAction(formData: FormData) {
  const user = await requireRole("super_admin", "admin", "manager");
  const sessionId = String(formData.get("sessionId"));
  const activityId = String(formData.get("activityId"));
  await deleteSession(sessionId, user.id);
  revalidatePath(`/admin/activities/${activityId}`);
}
