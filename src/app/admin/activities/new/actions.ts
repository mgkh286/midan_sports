"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { activityFormSchema } from "@/server/validation/activity";
import { createActivity } from "@/server/services/activity-admin-service";
import type { ActivityFormState } from "@/components/admin/activity-form";

export async function createActivityAction(_prev: ActivityFormState, formData: FormData): Promise<ActivityFormState> {
  const user = await requireRole("super_admin", "admin", "manager");
  const parsed = activityFormSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, fieldErrors };
  }

  let activityId: string;
  try {
    const activity = await createActivity(parsed.data, user.id);
    activityId = activity.id;
  } catch (err) {
    console.error("create activity failed", err);
    return { ok: false, error: "تعذر إنشاء النشاط — تأكد من أن الرابط غير مستخدم مسبقاً" };
  }

  redirect(`/admin/activities/${activityId}`); // outside try: must not be caught above
}
