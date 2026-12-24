"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import type { Publication } from "@/lib/publications";

/** Список публикаций с поиском по автору и названию и фильтром по году. */
export function PublicationsList({
  publications,
  years,
}: {
  publications: Publication[];
  years: string[];
}) {
  const [year, setYear] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  // Со страницы преподавателя приходят с ?q=Фамилия — сразу показываем его работы
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publications.filter(
      (p) =>
        (!year || p.year === year) &&
        (!q || (p.title + p.authors + p.source).toLowerCase().includes(q))
    );
    return years
      .map((y) => ({ year: y, items: list.filter((p) => p.year === y) }))
      .filter((g) => g.items.length > 0);
  }, [publications, years, year, query]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <label className="mt-9 flex items-center gap-3 rounded-[18px] border border-[rgba(0,136,255,0.26)] bg-white px-5 lg:max-w-[560px]">
        <Search className="size-6 shrink-0 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Автор, название, издание"
          className="h-[56px] w-full bg-transparent text-[17px] leading-[1.2] text-ink outline-none placeholder:text-muted lg:h-[63px] lg:text-[20px]"
        />
      </label>

      {/* Годы: на мобильном — одна прокручиваемая строка */}
      <div className="-mx-5 mt-6 flex gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setYear(null)}
          className={`shrink-0 rounded-[50px] px-5 py-2.5 text-[16px] leading-[1.2] transition-colors lg:text-[20px] ${
            year === null ? "bg-primary text-paper" : "bg-gray text-ink hover:bg-[#ececec]"
          }`}
        >
          Все годы
        </button>
        {years.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => setYear(year === y ? null : y)}
            className={`shrink-0 rounded-[50px] px-5 py-2.5 text-[16px] leading-[1.2] transition-colors lg:text-[20px] ${
              year === y ? "bg-primary text-paper" : "bg-gray text-ink hover:bg-[#ececec]"
            }`}
          >
            {y}
          </button>
        ))}
      </div>

      <p className="mt-5 text-[16px] leading-[1.2] text-muted">
        {total === 0 ? "Ничего не найдено" : `Найдено публикаций: ${total}`}
      </p>

      <div className="mt-8 flex flex-col gap-12">
        {groups.map((g) => (
          <section key={g.year}>
            <h2 className="font-display text-[24px] leading-[1.3] lg:text-[34px]">{g.year}</h2>
            <div className="mt-6 flex flex-col gap-4">
              {g.items.map((p, i) => (
                <article
                  key={`${g.year}-${i}`}
                  className="rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:p-7"
                >
                  <p className="font-display text-[16px] leading-[1.3] text-primary lg:text-[18px]">
                    {p.authors}
                  </p>
                  <h3 className="mt-3 text-[17px] leading-[1.3] text-ink lg:text-[20px]">
                    {p.title}
                  </h3>
                  {p.source && (
                    <p className="mt-3 text-[16px] leading-[1.2] text-muted">{p.source}</p>
                  )}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-4 inline-flex items-center gap-2 text-[16px] text-primary"
                    >
                      Открыть публикацию
                      <ArrowUpRight className="size-[20px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
