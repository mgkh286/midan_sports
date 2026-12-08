import Link from "next/link";
import type { Metadata } from "next";
import { listActiveBranches } from "@/server/repositories/catalog-repository";

export const metadata: Metadata = {
  title: "الفروع والمواقع الرياضية",
  description: "فروع ميدان ومنشآتها الرياضية في الدوحة والريان ولوسيل والوكرة والخور.",
};

export default async function BranchesPage() {
  const branches = await listActiveBranches();

  return (
    <div className="container-page py-10">
      <h1 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">الفروع والمواقع الرياضية</h1>
      <p className="mt-1 text-sm text-charcoal-700/70">منشآت حديثة موزعة في أنحاء دولة قطر.</p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {branches.map((b) => (
          <Link
            key={b.id}
            href={`/branches/${b.slug}`}
            className="rounded-xl border border-border bg-surface p-6 shadow-soft hover:shadow-raised"
          >
            <p className="font-arabic text-lg font-bold text-charcoal-900">{b.city}</p>
            <p className="mt-1 text-sm text-charcoal-700/70">{b.nameAr}</p>
            <p className="mt-1 text-xs text-charcoal-700/50">{b.addressAr}</p>
            <p className="mt-3 text-xs font-semibold text-maroon-600">{b.venues.length} منشأة رياضية</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
