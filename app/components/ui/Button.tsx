import Link from "next/link";
import { ReactNode } from "react";

type Variant = "primary" | "dark" | "outline" | "light";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition select-none whitespace-nowrap active:scale-[0.97]";

const sizes = {
  md: "h-[52px] px-7 text-[16px]",
  lg: "h-[63px] px-8 text-[18px]",
} as const;

const variants: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  dark: "bg-ink text-paper hover:bg-ink/85",
  outline: "border border-ink/15 text-ink hover:border-ink/40 bg-transparent",
  light: "bg-gray text-ink hover:bg-[#ececec]",
};

export function Button({
  children,
  href,
  variant = "primary",
  size = "lg",
  className = "",
  external = false,
}: {
  children: ReactNode;
  href: string;
  variant?: Variant;
  size?: keyof typeof sizes;
  className?: string;
  /** Внешняя ссылка — рендерит <a> с target="_blank" и rel. */
  external?: boolean;
}) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
