import Link from "next/link";
import { SectionHeader } from "./section-header";
import type { Branch, Venue } from "@prisma/client";

export function BranchesSection({ branches }: { branches: (Branch & { venues: Venue[] })[] }) {
  return (
    <section className="bg-surface-muted py-14">
      <div className="container-page">
        <SectionHeader eyebrow="أماكن رياضية حديثة" title="فروعنا في قطر" viewAllHref="/branches" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {branches.map((branch) => (
            <Link
              key={branch.id}
              href={`/branches/${branch.slug}`}
              className="rounded-xl border border-border bg-surface p-5 shadow-soft transition-shadow hover:shadow-raised"
            >
              <p className="font-arabic text-base font-bold text-charcoal-900">{branch.city}</p>
              <p className="mt-1 text-xs text-charcoal-700/60">{branch.nameAr}</p>
              <p className="mt-3 text-xs font-semibold text-maroon-600">{branch.venues.length} منشأة رياضية</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
