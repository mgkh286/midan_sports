/**
 * MIDAN icon/symbol — Concept A "Dynamic M" (see docs/BRAND.md).
 * Two abstract strokes forming an M whose right leg extends into a
 * motion/track sweep. Pure SVG so it scales cleanly from favicon to
 * app icon without a raster asset.
 */
export function LogoMark({ className, monochrome = false }: { className?: string; monochrome?: boolean }) {
  const primary = monochrome ? "currentColor" : "rgb(var(--color-lime))";
  const secondary = monochrome ? "currentColor" : "rgb(var(--color-navy))";

  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M6 38V12l12 14 6-8 6 8 12-14v26" stroke={secondary} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 26c4 2 8 1 12-3" stroke={primary} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
