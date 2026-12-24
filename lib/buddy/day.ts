import { lessonsFor, SEMESTER_START, weekKindOf, type Lesson } from "../schedule";

// Рабочие границы осенней выгрузки, не официальный календарь сессии.
export const FIRST = SEMESTER_START;
export const LAST = "2026-12-31";

export const pad = (n: number) => String(n).padStart(2, "0");
export const dayDate = (date: string) => new Date(date + "T12:00:00");
export const iso = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const inTerm = (s: string) => s >= FIRST && s <= LAST && iso(dayDate(s)) === s;
export const nextDay = (s: string, delta = 1) => {
  const d = dayDate(s);
  d.setDate(d.getDate() + delta);
  return iso(d);
};
const timeFmt = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Moscow",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function moscow(now = new Date()) {
  const [today, time] = timeFmt.format(now).split(" ");
  return { today, time };
}
export const caption = (s: string) =>
  dayDate(s).toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "long" });
export function schedule(group: string, date: string) {
  if (!inTerm(date)) return [];
  const d = dayDate(date);
  return lessonsFor(group, d.getDay(), weekKindOf(d), d);
}
export const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
export const scheduleURL = (group: string, date: string) =>
  "/schedule/?group=" + encodeURIComponent(group) + "&date=" + date + "#board";
export function findNext(
  group: string,
  start: string,
  time: string,
  test: (l: Lesson) => boolean = () => true,
) {
  for (let i = 0; i <= 20; i++) {
    const date = nextDay(start, i);
    if (!inTerm(date)) break;
    const lesson = schedule(group, date).find((l) => (i > 0 || l.from > time) && test(l));
    if (lesson) return { date, lesson };
  }
}
export const STEPS = [
  {
    id: "lks",
    title: "Открыть ЛКС",
    href: "https://lks.bmstu.ru/",
    ask: "Где открыть ЛКС и что там проверить?",
  },
  { id: "schedule", title: "Посмотреть расписание", ask: "Какая у меня следующая пара?" },
  { id: "room", title: "Узнать, где кафедра", ask: "Где находится кафедра ИУ-3?" },
  {
    id: "week",
    title: "Узнать тип недели",
    ask: "Что такое числитель и знаменатель? Какая сейчас неделя?",
  },
  { id: "plan", title: "Открыть учебные планы", href: "/plans/", ask: "Где найти учебный план?" },
  {
    id: "lab",
    title: "Подготовиться к лабораторной",
    ask: "Как подготовиться к первой лабораторной работе?",
  },
] as const;
export type Reference = { label: string; href: string };
export type Reply = {
  retrieval?: "TF-IDF" | "TF-IDF + E5";
  answer: string;
  sources: Reference[];
  mode: "local" | "ai" | "fallback";
  notice?: string;
  model?: string;
};
export type Exchange = { question: string; reply: Reply; preparation?: boolean };
