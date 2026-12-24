import { ReactNode } from "react";

/** Центрированный контейнер контента (до 1280px) с боковыми отступами. */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`container-x ${className}`}>{children}</div>;
}
