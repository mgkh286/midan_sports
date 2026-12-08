import type { Metadata } from "next";
import { listAuditLogs } from "@/server/repositories/admin-repository";

export const metadata: Metadata = { title: "سجل العمليات" };

const actionLabels: Record<string, string> = {
  "activity.created": "إنشاء نشاط",
  "activity.price_changed": "تغيير سعر",
  "activity.status_changed": "تغيير حالة النشاط",
  "session.created": "إضافة جلسة",
  "session.deleted": "حذف جلسة",
  "user.status_changed": "تغيير حالة مستخدم",
};

export default async function AuditLogsPage() {
  const logs = await listAuditLogs(150);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-arabic text-2xl font-bold text-charcoal-900">سجل العمليات</h1>
        <p className="mt-1 text-sm text-charcoal-700/70">كل عملية إدارية حساسة (سعر، حذف، تغيير حالة) مسجلة هنا مع القيم القديمة والجديدة.</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs text-charcoal-700/60">
              <th className="p-3 text-start font-normal">التاريخ</th>
              <th className="p-3 text-start font-normal">المستخدم</th>
              <th className="p-3 text-start font-normal">العملية</th>
              <th className="p-3 text-start font-normal">القيمة القديمة</th>
              <th className="p-3 text-start font-normal">القيمة الجديدة</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-border/60">
                <td className="p-3 whitespace-nowrap text-xs text-charcoal-700/60">
                  {log.createdAt.toLocaleString("ar-QA", { timeZone: "Asia/Qatar" })}
                </td>
                <td className="p-3 text-charcoal-700/70">
                  {log.user ? `${log.user.firstName} ${log.user.lastName}` : "النظام"}
                </td>
                <td className="p-3 font-semibold text-charcoal-900">{actionLabels[log.action] ?? log.action}</td>
                <td className="p-3 font-mono text-xs text-charcoal-700/60">
                  {log.oldValues ? JSON.stringify(log.oldValues) : "-"}
                </td>
                <td className="p-3 font-mono text-xs text-charcoal-700/60">
                  {log.newValues ? JSON.stringify(log.newValues) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && <p className="p-6 text-center text-sm text-charcoal-700/60">لا توجد عمليات مسجلة بعد.</p>}
      </div>
    </div>
  );
}
