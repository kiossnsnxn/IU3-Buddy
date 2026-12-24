"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import Link from "next/link";
import { COURSES, STACK_GROUPS, type Course, type StackItem } from "@/lib/stacks";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { CategoryMenu } from "./CategoryMenu";

/** Карточка технологии: 3D-картинка + плашка с названием.
    В макете у «Сети» плашки белые, у остальных — тёмные.
    Ведёт на страницу технологии со списком дисциплин. */
function StackCard({ item, light = false }: { item: StackItem; light?: boolean }) {
  return (
    <Link
      href={`/stacks/${item.slug}`}
      className="group flex h-full flex-col transition-transform duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.98]"
    >
      <div className="relative z-10 aspect-[305/282] overflow-hidden rounded-[22px] transition-shadow duration-300 group-hover:shadow-[0_22px_45px_-12px_rgba(42,99,246,0.35)]">
        <img
          src={`/images/stacks/${item.slug}.webp`}
          alt={item.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.18]"
        />
      </div>
      <div
        className={`relative -mt-7 flex flex-1 flex-col rounded-b-[28px] px-5 pb-5 pt-10 shadow-[0_5px_10px_rgba(72,78,94,0.08)] ${
          light ? "bg-white" : "bg-ink"
        }`}
      >
        <p
          className={`font-display text-[15px] leading-tight lg:text-[18px] ${
            light ? "text-ink" : "text-white"
          }`}
        >
          {item.name}
        </p>
        <p className={`mt-auto pt-1.5 text-[13px] ${light ? "text-ink/45" : "text-paper/45"}`}>
          {plural(item.courses.length)}
        </p>
      </div>
    </Link>
  );
}

/** Карточка дисциплины в общем списке — ведёт на страницу дисциплины. */
function CourseCard({ course }: { course: Course }) {
  const sems = course.load.map((l) => l.sem).join(", ");
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col rounded-card bg-paper p-5 shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition hover:-translate-y-1 active:scale-[0.98] lg:p-6"
    >
      <span className="font-display hyphens-auto break-words text-[17px] leading-[1.3] text-ink lg:text-[19px]" lang="ru">
        {course.title}
      </span>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-[14px] leading-[1.2] text-muted">
        {sems ? `${sems} семестр` : "Семестр уточняется"}
        <ArrowUpRight className="size-[20px] text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}

/** Ступени обучения в общем списке дисциплин. */
const LEVELS = [
  { prefix: "Бакалавр", title: "Бакалавриат" },
  { prefix: "Магистр", title: "Магистратура" },
] as const;

/** «1 дисциплина / 2 дисциплины / 5 дисциплин» */
function plural(n: number) {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return `${n} дисциплина`;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return `${n} дисциплины`;
  return `${n} дисциплин`;
}

export default function StacksPage() {
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STACK_GROUPS.map((g) => ({
      ...g,
      items: q ? g.items.filter((i) => i.name.toLowerCase().includes(q)) : g.items,
    }));
  }, [query]);

  // Дисциплины ищем по тому же запросу: по названию или по технологии
  const courses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COURSES;
    return COURSES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        STACK_GROUPS.some((g) =>
          g.items.some((i) => c.techs.includes(i.slug) && i.name.toLowerCase().includes(q))
        )
    );
  }, [query]);

  const total = groups.reduce((n, g) => n + g.items.length, 0) + courses.length;

  return (
    // overflow-x-clip: лента чипов уходит под край экрана и не должна двигать страницу
    <div className="bg-gray overflow-x-clip py-10 lg:py-14">
      <Container>
        <BackLink label="назад" />

        {/* Заголовок + поиск */}
        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-[36px] leading-tight sm:text-[40px] lg:text-[52px]">
            Стеки технологий
          </h1>
          <label className="flex w-full items-center gap-3 rounded-full border border-[#cfdfff] bg-white px-5 py-3.5 lg:w-[320px]">
            <Search className="size-5 shrink-0 text-ink/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Технология или дисциплина"
              className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-ink/40"
            />
          </label>
        </div>

        <CategoryMenu groups={STACK_GROUPS} />

        {/* Секции с карточками */}
        <div className="mt-12 flex flex-col gap-14">
          {total === 0 ? (
            <p className="rounded-card bg-paper px-6 py-16 text-center text-[17px] text-ink/55">
              По запросу ничего не найдено.
            </p>
          ) : (
            groups.map((group) =>
              group.items.length === 0 ? null : (
                <section key={group.title}>
                  <h2 className="font-display text-[26px] lg:text-[34px]">{group.title}</h2>
                  <div className="mt-7 grid grid-cols-2 items-stretch gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {group.items.map((item, i) => (
                      <StackCard key={`${item.name}-${i}`} item={item} light={group.title === "Сети"} />
                    ))}
                  </div>
                </section>
              )
            )
          )}

          {/* Все дисциплины кафедры — в том числе те, у которых нет отдельного стека */}
          {courses.length > 0 && (
            <section id="courses" className="scroll-mt-24">
              <h2 className="font-display text-[26px] lg:text-[34px]">Дисциплины кафедры</h2>
              {LEVELS.map((level) => {
                const list = courses.filter((c) => c.level.startsWith(level.prefix));
                if (list.length === 0) return null;
                return (
                  <div key={level.prefix} className="mt-7">
                    <h3 className="font-display text-[18px] text-muted lg:text-[22px]">
                      {level.title} · {plural(list.length)}
                    </h3>
                    <div className="mt-5 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {list.map((c) => (
                        <CourseCard key={c.slug} course={c} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}
