import { cn } from "@/lib/cn";
import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-lime-500 text-navy-900 hover:bg-lime-400 shadow-soft",
  secondary: "bg-navy-900 text-white hover:bg-navy-800",
  outline: "border border-border bg-transparent text-charcoal-900 hover:bg-surface-muted",
  ghost: "bg-transparent text-charcoal-900 hover:bg-surface-muted",
  danger: "bg-error text-white hover:opacity-90",
} as const;

const sizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-base",
} as const;

type BaseProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
};

export function buttonClasses({ variant = "primary", size = "md", className }: BaseProps) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  ...props
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={buttonClasses({ variant, size, className })} {...props} />;
}

export function LinkButton({
  href,
  variant,
  size,
  className,
  children,
}: BaseProps & { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })}>
      {children}
    </Link>
  );
}
