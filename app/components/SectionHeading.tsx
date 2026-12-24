import Link from "next/link";
import { ArrowUpRight } from "./icons/ArrowUpRight";
import { ReactNode } from "react";

/** Заголовок секции с опциональной ссылкой-действием справа. */
export function SectionHeading({
  children,
  action,
  light = false,
  className = "",
}: {
  children: ReactNode;
  action?: { label: string; href: string };
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <h2
        className={`font-display text-[26px] leading-tight sm:text-[30px] lg:text-[34px] ${
          light ? "text-paper" : "text-ink"
        }`}
      >
        {children}
      </h2>
      {action && (
        <Link
          href={action.href}
          className={`inline-flex items-center gap-1 text-[15px] font-medium transition-colors ${
            light ? "text-paper/70 hover:text-paper" : "text-primary hover:text-primary-hover"
          }`}
        >
          {action.label}
          <ArrowUpRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
