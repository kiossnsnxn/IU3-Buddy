"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_GROUP, initialGroup, rememberGroup } from "@/lib/selectedGroup";
import { dayDate, inTerm, moscow } from "@/lib/buddy/day";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import {
  DAY_NAMES,
  DAY_SHORT,
  GROUPS,
  LAB_NOTE,
  LAB_SOURCE,
  SEMESTER,
  SOURCE,
  TYPE_LABEL,
  WEEK_LABEL,
  groupCourse,
  groupLevel,
  hasLabs,
  hasLessons,
  lessonsFor,
  mondayOf,
  SEMESTER_START,
  weekKindOf,
  type LessonType,
  type WeekKind,
} from "@/lib/schedule";

const TYPE_STYLE: Record<LessonType, string> = {
  lecture: "bg-primary/10 text-primary",
  seminar: "bg-[#efe6ff] text-[#7c4dff]",
  lab: "bg-[#e4f7e9] text-[#1ca14e]",
  practice: "bg-[#fff1e0] text-[#e0562a]",
  self_study: "bg-gray text-ink/55",
  other: "bg-[#eeedff] text-[#6c5ce7]",
};

/** Цвет полосы слева — тот же код типа занятия, что и у чипа. */
const TYPE_COLOR: Record<LessonType, string> = {
  lecture: "#2a63f6",
  seminar: "#7c4dff",
  lab: "#1ca14e",
  practice: "#e0562a",
  self_study: "#b2bec3",
  other: "#a29bfe",
};

/** Группы для выпадающего списка: ступень → курс → группы. */
const GROUP_OPTIONS = (() => {
  const map = new Map<string, string[]>();
  for (const g of GROUPS) {
    const course = groupCourse(g);
    const label = `${groupLevel(g)}${course ? `, ${course} курс` : ""}`;
    map.set(label, [...(map.get(label) ?? []), g]);
  }
  return [...map.entries()];
})();

// Одинаковая разметка при статической сборке и первой отрисовке в браузере.
// Затем выбирается день в Москве или дата из ссылки Buddy.
export function ScheduleBoard() {
  const [group, setGroup] = useState(DEFAULT_GROUP);
  const [today, setToday] = useState(SEMESTER_START);
  const [day, setDay] = useState(dayDate(SEMESTER_START).getDay() - 1);
  const [monday, setMonday] = useState(() => mondayOf(dayDate(SEMESTER_START)));
  const [week, setWeek] = useState<WeekKind | "any">(() => weekKindOf(monday));
  const [query, setQuery] = useState("");

  function moveWeek(offset: number) {
    const next = new Date(monday);
    next.setDate(next.getDate() + offset * 7);
    setMonday(next);
    setWeek(weekKindOf(next));
  }

  // Переход из Buddy сохраняет выбранные группу и дату.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const date = params.get("date");
    const frame = requestAnimationFrame(() => {
      setGroup(initialGroup(params));
      const current = moscow().today;
      setToday(current);
      const selected = date && inTerm(date) ? date : inTerm(current) ? current : SEMESTER_START;
      const d = dayDate(selected);
      // В воскресенье открываем ближайший учебный понедельник в пределах семестра.
      if (!d.getDay()) d.setDate(d.getDate() + 1);
      setDay(d.getDay() - 1);
      setMonday(mondayOf(d));
      setWeek(weekKindOf(d));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const { dates, kind, range, isCurrent } = useMemo(() => {
    const days = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
    const short = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
    return {
      dates: days,
      kind: weekKindOf(monday),
      range: `${short.format(days[0])} — ${short.format(days[5])}`,
      isCurrent: monday.getTime() === mondayOf(dayDate(today)).getTime(),
    };
  }, [monday, today]);

  const todayKey = dayDate(today).toDateString();
  const longDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

  const lessons = useMemo(() => {
    const list = lessonsFor(group, day + 1, week, dates[day]);
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((l) =>
      [l.title, l.teacher, l.room].join(" ").toLowerCase().includes(q)
    );
  }, [group, day, week, query, dates]);
  const groupHasLabs = hasLabs(group);

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      {/* Параметры */}
      <aside className="rounded-card bg-paper p-6 lg:p-7">
        <h3 className="font-display mb-5 text-[18px] text-ink">Параметры расписания</h3>

        <label htmlFor="group" className="text-[14px] font-medium text-ink/70">
          Учебная группа
        </label>
        <div className="relative mt-2">
          <select
            id="group"
            value={group}
            onChange={(e) => {
              setGroup(e.target.value);
              rememberGroup(e.target.value);
            }}
            className="h-[52px] w-full appearance-none rounded-2xl border border-ink/10 bg-white px-5 pr-10 text-[15px] font-medium text-ink outline-none focus:border-primary/40"
          >
            {GROUP_OPTIONS.map(([label, list]) => (
              <optgroup key={label} label={label}>
                {list.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronRight className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 rotate-90 text-ink/40" />
        </div>
        <p className="mt-2 text-[13px] leading-snug text-ink/40">
          Список ограничен группами кафедры ИУ-3, чтобы не перегружать интерфейс всем
          университетским расписанием.
        </p>

        <span className="mt-6 block text-[14px] font-medium text-ink/70">Неделя</span>
        <div className="mt-2 flex gap-2">
          {(
            [
              ["any", "Все"],
              ["numerator", "Числитель"],
              ["denominator", "Знаменатель"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setWeek(value)}
              className={`flex-1 rounded-2xl px-3 py-3 text-[14px] font-medium transition-colors ${
                week === value
                  ? "bg-primary text-white"
                  : "bg-white text-ink/70 hover:bg-gray"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label htmlFor="q" className="mt-6 block text-[14px] font-medium text-ink/70">
          Быстрый поиск
        </label>
        <div className="relative mt-2">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/35" />
          <input
            id="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Предмет, преподаватель, аудитория"
            className="h-[52px] w-full rounded-2xl border border-ink/10 bg-white pl-12 pr-4 text-[15px] text-ink outline-none placeholder:text-ink/35 focus:border-primary/40"
          />
        </div>

        <div className="mt-6 rounded-2xl bg-primary p-6 text-white">
          <p className="text-[13px] text-white/80">Выбрана группа</p>
          <p className="font-display mt-1 text-[24px]">{group}</p>
          <p className="mt-3 text-[14px] leading-snug text-white/80">{SEMESTER}. {SOURCE}</p>
          {group === "ИУ3-12Б" && (
            <a
              href="/IU3-12B.pdf"
              className="mt-4 inline-block rounded-xl bg-white px-4 py-3 text-[14px] font-bold text-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Расписание на неделю · PDF
            </a>
          )}
          {groupHasLabs && (
            <p className="mt-2 text-[14px] leading-snug text-white/80">
              Лабораторные работы — по расписанию стенда кафедры.
            </p>
          )}
        </div>
      </aside>

      {/* Расписание */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[14px] font-medium text-primary">
              {DAY_NAMES[day]}, {longDate.format(dates[day])}
            </span>
            <h3 className="font-display mt-1 text-[20px] lg:text-[24px]">
              Расписание для {group}
            </h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setDay((d) => Math.max(0, d - 1))}
              className="flex size-10 items-center justify-center rounded-full bg-gray text-ink/60 transition-colors hover:bg-[#ececec]"
              aria-label="Предыдущий день"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={() => setDay((d) => Math.min(DAY_SHORT.length - 1, d + 1))}
              className="flex size-10 items-center justify-center rounded-full bg-gray text-ink/60 transition-colors hover:bg-[#ececec]"
              aria-label="Следующий день"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        {/* Неделя: даты и чередование числитель/знаменатель */}
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-gray px-4 py-3">
          <button
            onClick={() => moveWeek(-1)}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-white hover:text-ink"
            aria-label="Предыдущая неделя"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="text-center leading-tight">
            <span className="block text-[14px] font-medium text-ink">{range}</span>
            <span className="text-[12px] text-ink/45">
              {WEEK_LABEL[kind]}
              {isCurrent
                ? " · текущая неделя"
                : monday.getTime() === mondayOf(dayDate(SEMESTER_START)).getTime()
                  ? " · первая учебная неделя"
                  : ""}
            </span>
          </div>
          <button
            onClick={() => moveWeek(1)}
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-ink/50 transition-colors hover:bg-white hover:text-ink"
            aria-label="Следующая неделя"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Дни недели */}
        <div className="mt-3 grid grid-cols-6 gap-2">
          {DAY_SHORT.map((short, i) => (
            <button
              key={short}
              onClick={() => setDay(i)}
              className={`flex flex-col items-center rounded-2xl py-3 transition-colors ${
                day === i ? "bg-primary text-white" : "bg-gray text-ink/70 hover:bg-[#ececec]"
              }`}
            >
              <span className="text-[12px] font-medium">{short}</span>
              <span
                className={`mt-0.5 text-[15px] font-bold ${
                  day === i
                    ? "text-white"
                    : dates[i].toDateString() === todayKey
                      ? "text-primary"
                      : "text-ink"
                }`}
              >
                {dates[i].getDate()}
              </span>
              <span
                className={`mt-1.5 size-1.5 rounded-full ${
                  hasLessons(group, i + 1, week, dates[i])
                    ? day === i
                      ? "bg-white"
                      : "bg-primary"
                    : "bg-transparent"
                }`}
                aria-hidden
              />
            </button>
          ))}
        </div>

        {/* Пары */}
        <div className="mt-5 flex flex-col gap-4 rounded-card bg-white p-3 lg:p-4">
          {lessons.map((l, i) => {
            return (
              <div
                key={`${l.from}-${l.week}-${i}`}
                className="flex gap-4 rounded-card bg-white p-4 shadow-[0_8px_24px_-12px_rgba(72,78,94,0.25)] ring-1 ring-ink/5 lg:p-5"
              >
                <div className="flex shrink-0 flex-col justify-between py-1 text-[13px] font-medium text-ink/50">
                  <span>{l.from}</span>
                  <span>{l.to}</span>
                </div>
                <span
                  className="w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: TYPE_COLOR[l.type] }}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-display text-[17px] leading-snug text-ink">{l.title}</h4>
                  {l.teacher && <p className="mt-1 text-[14px] text-ink/50">{l.teacher}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="flex flex-wrap gap-2">
                      {l.room && (
                        <span className="inline-flex rounded-full bg-[#e4f7e9] px-3 py-1 text-[13px] font-medium text-[#1ca14e]">
                          {l.room}
                        </span>
                      )}
                      {l.week !== "all" && (
                        <span className="inline-flex rounded-full bg-gray px-3 py-1 text-[13px] font-medium text-ink/60">
                          {WEEK_LABEL[l.week]}
                        </span>
                      )}
                      {l.isLab && (
                        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary">
                          стенд кафедры
                        </span>
                      )}
                      {l.details?.map((d) => (
                        <span
                          key={d}
                          className="inline-flex rounded-full bg-gray px-3 py-1 text-[13px] font-medium text-ink/60"
                        >
                          {d}
                        </span>
                      ))}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-medium ${TYPE_STYLE[l.type]}`}
                    >
                      {TYPE_LABEL[l.type]}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          {lessons.length === 0 && (
            <div className="rounded-card bg-paper p-10 text-center text-[15px] text-ink/45">
              В этот день занятий нет.
            </div>
          )}
        </div>

        {/* Пояснение к лабораторным кафедры — как подпись в приложении */}
        {lessons.some((l) => l.isLab) && (
          <p className="mt-4 rounded-2xl bg-primary/5 px-5 py-4 text-[14px] leading-snug text-ink/60">
            {LAB_SOURCE}. {LAB_NOTE}
          </p>
        )}
      </div>
    </div>
  );
}
