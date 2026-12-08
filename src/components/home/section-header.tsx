import Link from "next/link";

export function SectionHeader({
  eyebrow,
  title,
  viewAllHref,
}: {
  eyebrow?: string;
  title: string;
  viewAllHref?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-wide text-maroon-600">{eyebrow}</p>}
        <h2 className="font-arabic text-2xl font-bold text-charcoal-900 md:text-3xl">{title}</h2>
      </div>
      {viewAllHref && (
        <Link href={viewAllHref} className="shrink-0 text-sm font-semibold text-navy-900 hover:underline">
          عرض الكل ←
        </Link>
      )}
    </div>
  );
}
