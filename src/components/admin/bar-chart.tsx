export function BarChart({ data }: { data: { date: string; amount: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.amount));

  return (
    <div className="flex h-40 items-end gap-1.5">
      {data.map((d) => (
        <div key={d.date} className="group relative flex-1">
          <div
            className="rounded-t-sm bg-lime-500 transition-colors group-hover:bg-lime-400"
            style={{ height: `${Math.max(4, (d.amount / max) * 140)}px` }}
          />
          <span className="pointer-events-none absolute bottom-full mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-navy-900 px-2 py-1 text-[10px] text-white group-hover:block ltr:left-1/2 rtl:right-1/2 rtl:translate-x-1/2">
            {d.date.slice(5)} · {d.amount.toLocaleString()} ر.ق
          </span>
        </div>
      ))}
    </div>
  );
}
