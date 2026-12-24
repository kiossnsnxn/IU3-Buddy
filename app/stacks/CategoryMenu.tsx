"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { StackGroup } from "@/lib/stacks";

/**
 * Чипы категорий из макета: по клику раскрывается список технологий группы,
 * из него можно перейти на страницу технологии.
 */
export function CategoryMenu({ groups }: { groups: StackGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="-mx-5 mt-6 flex gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:mt-7 lg:flex-wrap lg:overflow-visible lg:px-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {groups.map((group) => {
        const isOpen = open === group.title;
        return (
          <div key={group.title} className="relative shrink-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : group.title)}
              className={`inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[16px] leading-[1.2] shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition-colors lg:text-[18px] ${
                isOpen ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {group.title}
              <ChevronDown className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-30 max-h-[320px] w-[260px] overflow-y-auto rounded-[20px] bg-white py-2 shadow-[0_18px_50px_-16px_rgba(72,78,94,0.35)]">
                {group.items.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/stacks/${item.slug}`}
                    onClick={() => setOpen(null)}
                    className="block px-6 py-2.5 text-[16px] leading-[1.3] text-muted transition-colors hover:bg-gray hover:text-primary"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
