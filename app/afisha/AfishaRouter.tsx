"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { EventDetail } from "./EventDetail";

/**
 * Статический экспорт не может заранее собрать страницы живых событий,
 * поэтому карточка открывается на этом же маршруте: /afisha/?event=<id>
 * (так же устроены новости: /news/?post=<id>).
 */
export function AfishaRouter({ children }: { children: ReactNode }) {
  const id = useSearchParams().get("event");
  return id ? <EventDetail key={id} id={id} /> : <>{children}</>;
}
