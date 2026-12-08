import type { Metadata } from "next";
import { listActiveSports, listActiveBranches } from "@/server/repositories/catalog-repository";
import { listAllTrainersAdmin } from "@/server/repositories/admin-repository";
import { ActivityForm } from "@/components/admin/activity-form";
import { createActivityAction } from "./actions";

export const metadata: Metadata = { title: "نشاط جديد" };

export default async function NewActivityPage() {
  const [sports, branches, trainers] = await Promise.all([
    listActiveSports(),
    listActiveBranches(),
    listAllTrainersAdmin(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">إنشاء نشاط جديد</h1>
      <div className="max-w-3xl rounded-xl border border-border bg-surface p-6">
        <ActivityForm
          action={createActivityAction}
          initialState={{ ok: false }}
          sports={sports}
          trainers={trainers}
          branches={branches}
          submitLabel="إنشاء النشاط"
        />
      </div>
    </div>
  );
}
