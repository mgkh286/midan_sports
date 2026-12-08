import type { Metadata } from "next";
import { listUsersAdmin } from "@/server/repositories/admin-repository";
import { Badge } from "@/components/ui/badge";
import { toggleUserStatusAction } from "./actions";

export const metadata: Metadata = { title: "إدارة المستخدمين" };

export default async function AdminUsersPage({ searchParams }: { searchParams: { q?: string } }) {
  const users = await listUsersAdmin(searchParams.q);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900">إدارة المستخدمين</h1>

      <form method="GET" className="flex gap-3">
        <input
          type="search"
          name="q"
          defaultValue={searchParams.q}
          placeholder="بحث بالاسم أو البريد الإلكتروني..."
          className="h-10 flex-1 rounded-md border border-border px-3 text-sm"
        />
        <button type="submit" className="h-10 rounded-md bg-navy-900 px-4 text-sm font-semibold text-white">
          بحث
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted text-start text-xs text-charcoal-700/60">
              <th className="p-3 text-start font-normal">الاسم</th>
              <th className="p-3 text-start font-normal">البريد الإلكتروني</th>
              <th className="p-3 text-start font-normal">الأدوار</th>
              <th className="p-3 text-start font-normal">الحالة</th>
              <th className="p-3 text-start font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/60 hover:bg-surface-muted">
                <td className="p-3 font-semibold text-charcoal-900">
                  {u.firstName} {u.lastName}
                </td>
                <td className="p-3 text-charcoal-700/70" dir="ltr">
                  {u.email}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {u.roles.map((r) => (
                      <Badge key={r.roleId} tone="navy">
                        {r.role.name}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="p-3">
                  <Badge tone={u.status === "active" ? "success" : u.status === "blocked" ? "error" : "warning"}>
                    {u.status === "active" ? "نشط" : u.status === "blocked" ? "محظور" : "غير مفعّل"}
                  </Badge>
                </td>
                <td className="p-3">
                  <form action={toggleUserStatusAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    <input type="hidden" name="nextStatus" value={u.status === "blocked" ? "active" : "blocked"} />
                    <button type="submit" className="text-xs font-semibold text-navy-900 hover:underline">
                      {u.status === "blocked" ? "إلغاء الحظر" : "حظر"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
