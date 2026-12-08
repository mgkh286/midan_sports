import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getActivityForAdmin, listAllTrainersAdmin } from "@/server/repositories/admin-repository";
import { listActiveSports, listActiveBranches } from "@/server/repositories/catalog-repository";
import { ActivityForm } from "@/components/admin/activity-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { formatSessionDate, formatSessionTime } from "@/lib/format";
import { updateActivityAction, setStatusAction, addSessionAction, deleteSessionAction } from "./actions";

export const metadata: Metadata = { title: "تعديل النشاط" };

const statusLabels = { draft: "مسودة", published: "منشور", archived: "مؤرشف" } as const;
const statusTone = { draft: "warning", published: "success", archived: "navy" } as const;

export default async function EditActivityPage({ params }: { params: { id: string } }) {
  const [activity, sports, branches, trainers] = await Promise.all([
    getActivityForAdmin(params.id),
    listActiveSports(),
    listActiveBranches(),
    listAllTrainersAdmin(),
  ]);
  if (!activity) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-arabic text-2xl font-bold text-charcoal-900">{activity.titleAr}</h1>
          <Badge tone={statusTone[activity.status]} className="mt-2">
            {statusLabels[activity.status]}
          </Badge>
        </div>
        <div className="flex gap-2">
          {activity.status !== "published" && (
            <form action={setStatusAction}>
              <input type="hidden" name="id" value={activity.id} />
              <input type="hidden" name="status" value="published" />
              <Button type="submit" variant="primary" size="sm">
                نشر الآن
              </Button>
            </form>
          )}
          {activity.status === "published" && (
            <form action={setStatusAction}>
              <input type="hidden" name="id" value={activity.id} />
              <input type="hidden" name="status" value="archived" />
              <Button type="submit" variant="outline" size="sm">
                أرشفة
              </Button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">بيانات النشاط</h2>
        <ActivityForm
          action={updateActivityAction}
          initialState={{ ok: false }}
          activity={activity}
          sports={sports}
          trainers={trainers}
          branches={branches}
          submitLabel="حفظ التعديلات"
        />
      </div>

      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6">
        <h2 className="mb-4 font-arabic text-lg font-bold text-charcoal-900">الجلسات</h2>

        <div className="mb-5 flex flex-col gap-2">
          {activity.sessions.length === 0 && <p className="text-sm text-charcoal-700/60">لا توجد جلسات بعد.</p>}
          {activity.sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
              <span>
                {formatSessionDate(s.startAt)} · {formatSessionTime(s.startAt)} — {s.bookedSeats}/{s.capacity} مقعد
              </span>
              <form action={deleteSessionAction}>
                <input type="hidden" name="sessionId" value={s.id} />
                <input type="hidden" name="activityId" value={activity.id} />
                <button type="submit" className="text-xs font-semibold text-error hover:underline">
                  حذف
                </button>
              </form>
            </div>
          ))}
        </div>

        <form action={addSessionAction} className="grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-4">
          <input type="hidden" name="activityId" value={activity.id} />
          <Field label="تاريخ ووقت البداية" htmlFor="startAt">
            <Input id="startAt" name="startAt" type="datetime-local" required />
          </Field>
          <Field label="المدة (دقيقة)" htmlFor="durationMinutes">
            <Input id="durationMinutes" name="durationMinutes" type="number" defaultValue={60} min={15} max={300} required />
          </Field>
          <Field label="السعة" htmlFor="capacity">
            <Input id="capacity" name="capacity" type="number" defaultValue={activity.capacityDefault} min={1} required />
          </Field>
          <Field label="المدرب" htmlFor="sessionTrainerId">
            <Select id="sessionTrainerId" name="trainerId" defaultValue={activity.trainerId ?? ""}>
              <option value="">افتراضي</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nameAr}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-4">
            <Button type="submit" variant="secondary" size="sm">
              + إضافة جلسة
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
