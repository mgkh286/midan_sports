export function Stats({
  stats,
}: {
  stats: { activities: number; trainers: number; members: number; sports: number };
}) {
  const items = [
    { label: "دورة وفعالية", value: stats.activities },
    { label: "مدرب معتمد", value: stats.trainers },
    { label: "عضو مسجل", value: stats.members },
    { label: "رياضة مختلفة", value: stats.sports },
  ];

  return (
    <section className="container-page py-14">
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-surface-muted p-8 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="text-center">
            <p className="font-mono text-3xl font-bold tabular-nums text-navy-900 md:text-4xl">{item.value}+</p>
            <p className="mt-1 text-sm text-charcoal-700/70">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
