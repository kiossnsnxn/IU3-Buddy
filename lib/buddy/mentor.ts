import { findNext, inTerm, nextDay, scheduleURL, STEPS, dayDate, type Reference } from "./day";
import { weekKindOf, WEEK_LABEL } from "../schedule";

export const DEMO = { today: "2026-09-16", time: "19:15" };
export const INTRO_DONE = ["lks", "schedule", "room", "week"];
export const PHASES = ["Старт", "В вузе", "Учёба"];
export const stageOf = (done: string[]) => {
  const index = STEPS.findIndex((step) => !done.includes(step.id));
  return index < 0 ? PHASES.length - 1 : Math.floor(index / 2);
};
export type Clock = typeof DEMO;
export type StepId = (typeof STEPS)[number]["id"];
export type Suggestion = {
  id: StepId;
  day: string;
  heading: string;
  time: string;
  choices: string[];
  action: string;
  question: string;
  advice: string[];
  schedule: Reference;
  subject: string;
};
export function suggestion(group: string, clock: Clock, done: string[]): Suggestion | undefined {
  if (!inTerm(clock.today) || STEPS.every((s) => done.includes(s.id))) return;
  const tomorrow = nextDay(clock.today);
  const lab = !done.includes("lab") && findNext(group, clock.today, clock.time, (l) => l.type === "lab");
  const urgent = lab && lab.date <= tomorrow ? lab : undefined;
  const next = urgent || findNext(group, clock.today, clock.time);
  if (!next || next.date > nextDay(clock.today, 3)) return;
  const { lesson: l, date: day } = next;
  const when =
    day === clock.today
      ? "Сегодня"
      : day === tomorrow
        ? "Завтра"
        : dayDate(day).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  const room = l.room ? " · " + l.room : "";
  const base = {
    day,
    subject: l.title,
    time: l.from + "–" + l.to,
    schedule: { label: "Расписание " + group, href: scheduleURL(group, day) },
  };
  if (urgent) {
    const computer = /информатик|эвм|программир/i.test(l.title);
    const choices = [
      computer ? "Проверь, что пример из задания запускается." : "Найди задание и проверь свой вариант.",
      "Уточни, что показать преподавателю на защите.",
      "Отметь в методичке, какие результаты нужно записать.",
    ];
    if (l.room.includes(",") || l.details?.some((v) => v.includes("п/гр")))
      choices.unshift("Уточни у старосты свою подгруппу и аудиторию.");
    const advice = [
      "Найди задание и свой вариант. Сформулируй цель работы одним предложением.",
      computer
        ? "Запусти программу на простом примере и сравни результат с расчётом вручную."
        : /хими/i.test(l.title)
          ? "Прочитай правила безопасности из методички. Приступай к опыту только с разрешения преподавателя."
          : "Подготовь таблицу для результатов и отметь, что нужно измерить.",
      "Уточни формат отчёта. Подготовь короткое объяснение результата и вопрос преподавателю.",
    ];
    return {
      ...base,
      id: "lab",
      heading: when + " в " + l.from + " · Лабораторная",
      subject: l.title + room,
      choices,
      action: "Как подготовиться?",
      question:
        l.title === "Информатика"
          ? "Как подготовиться к лабораторной по информатике?"
          : "Как подготовиться к лабораторной по предмету «" + l.title + "»?",
      advice,
    };
  }
  if (!done.includes("schedule"))
    return {
      ...base,
      id: "schedule",
      heading: when + " в " + l.from + " · Ближайшая пара",
      subject: l.title + room,
      choices: [
        "Посмотри, где пройдёт следующая пара.",
        "Проверь, есть ли время на переход между корпусами.",
      ],
      action: "Посмотреть пары",
      question: "Какие пары у меня " + day.slice(8) + "." + day.slice(5, 7) + ".2026?",
      advice: [],
    };
  if (!done.includes("week"))
    return {
      ...base,
      id: "week",
      heading: when + " · " + WEEK_LABEL[weekKindOf(dayDate(day))],
      subject: l.title + " · " + l.from + room,
      choices: [
        "Сверь пары с типом недели в расписании.",
        "Занятия по числителю и знаменателю чередуются.",
      ],
      action: "Как читать расписание?",
      question:
        "Что такое числитель и знаменатель? Какая неделя " +
        day.slice(8) +
        "." +
        day.slice(5, 7) +
        ".2026?",
      advice: [],
    };
  if (!done.includes("room") && day <= tomorrow)
    return {
      ...base,
      id: "room",
      heading: when + " в " + l.from + " · Ближайшая пара",
      subject: l.title + room,
      choices: [
        "Сохрани схему прохода на кафедру на случай вопросов.",
        "Узнай, где искать кафедру ИУ-3 между парами.",
      ],
      action: "Где находится кафедра?",
      question: "Где находится кафедра ИУ-3?",
      advice: [],
    };
}
