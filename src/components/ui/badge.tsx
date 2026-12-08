import { cn } from "@/lib/cn";

const tones = {
  lime: "bg-lime-500/15 text-navy-900 border-lime-500/40",
  navy: "bg-navy-900/5 text-navy-900 border-navy-900/15",
  maroon: "bg-maroon-500/10 text-maroon-600 border-maroon-500/25",
  success: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  error: "bg-error/10 text-error border-error/25",
  info: "bg-info/10 text-info border-info/25",
} as const;

export function Badge({
  tone = "navy",
  className,
  children,
}: {
  tone?: keyof typeof tones;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
