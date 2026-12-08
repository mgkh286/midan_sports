import Link from "next/link";
import { LogoMark } from "@/components/ui/logo-mark";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-muted px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <LogoMark className="h-9 w-9" />
          <span className="font-arabic text-xl font-bold text-navy-900">ميدان</span>
        </Link>
        <div className="rounded-2xl border border-border bg-surface p-8 shadow-card">
          <h1 className="text-xl font-bold text-charcoal-900">{title}</h1>
          <p className="mt-1 text-sm text-charcoal-700/70">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-sm text-charcoal-700/70">{footer}</p>
      </div>
    </main>
  );
}
