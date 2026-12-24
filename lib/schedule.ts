/**
 * Расписание занятий кафедры ИУ-3.
 * `schedule.json` — выгрузка из ЛКС МГТУ им. Н. Э. Баумана (lks.bmstu.ru),
 * `lab_schedule.json` — расписание лабораторных работ на стенде кафедры.
 * Оба файла общие с мобильным приложением (IU3): правятся в одном месте
 * и копируются в оба проекта. Логика слияния повторяет приложение
 * (ScheduleCatalog.swift): лабораторные кафедры дополняют расписание группы
 * и вытесняют пересекающиеся с ними по времени пары из ЛКС.
 */
import raw from "./schedule.json";
import labRaw from "./lab_schedule.json";

export type LessonType = "lecture" | "seminar" | "lab" | "practice" | "self_study" | "other";
/** На какой неделе идёт занятие: обе, числитель или знаменатель. */
export type WeekKind = "all" | "numerator" | "denominator";

export type Slot = { n: number; from: string; to: string };

/** Занятие из ЛКС. Время пары может отличаться от стандартного слота. */
type RawLesson = {
  slot: number;
  from?: string;
  to?: string;
  type: string;
  title: string;
  teacher: string;
  room: string;
  week: WeekKind;
};

/** Занятие в том виде, в каком его показывает доска расписания. */
export type Lesson = {
  from: string;
  to: string;
  type: LessonType;
  title: string;
  teacher: string;
  room: string;
  week: WeekKind;
  /** Лабораторная со стенда кафедры, а не пара из ЛКС */
  isLab?: boolean;
  /** Подгруппа и пометки к лабораторной: «1 п/гр», «с 6-й недели» */
  details?: string[];
};

type ScheduleFile = {
  semester: string;
  source: string;
  slots: Slot[];
  /** группа → день недели (1 — понедельник) → занятия */
  groups: Record<string, Record<string, RawLesson[]>>;
};

/** Лабораторная работа кафедры (lab_schedule.json). */
type LabLesson = {
  /** День недели, 1 — понедельник */
  day: number;
  from: string;
  to: string;
  room: string;
  /** Группы, возможно с подгруппой: «ИУ3-51Б (1 п/гр)» */
  groups: string[];
  week: WeekKind;
  /** Только эти учебные недели */
  weeks?: number[];
  /** Начиная с этой учебной недели */
  fromWeek?: number;
  /** Начиная с даты, yyyy-MM-dd */
  fromDate?: string;
  type: string;
  title: string;
  teacher: string;
  /** «по подгруппам», «занятия чередуются» */
  note?: string;
};

type LabFile = { source: string; note?: string; lessons: LabLesson[] };

const schedule = raw as ScheduleFile;
const labs = labRaw as LabFile;

export const SEMESTER = schedule.semester;
export const SOURCE = schedule.source;
export const SLOTS = schedule.slots;
export const LAB_SOURCE = labs.source;
export const LAB_NOTE = labs.note ?? "";

/** Группы кафедры: сначала по курсу, внутри курса — бакалавриат, специалитет, магистратура, аспирантура. */
const LEVEL_ORDER: Record<string, number> = { Б: 0, М: 1, А: 2 };

function groupKey(g: string) {
  const m = g.match(/^ИУ3([А-ЯЁ]*)-(\d)(\d)([А-ЯЁ])$/);
  if (!m) return [9, 9, g] as const;
  return [LEVEL_ORDER[m[4]] ?? 3, Number(m[2]), g] as const;
}

export const GROUPS = Object.keys(schedule.groups).sort((a, b) => {
  const [la, sa] = groupKey(a);
  const [lb, sb] = groupKey(b);
  return la - lb || sa - sb || a.localeCompare(b, "ru");
});

/** Ступень обучения по суффиксу группы: «Б», «М», «А». */
export function groupLevel(g: string): string {
  const suffix = g.match(/([А-ЯЁ])$/)?.[1];
  if (suffix === "М") return "Магистратура";
  if (suffix === "А") return "Аспирантура";
  return "Бакалавриат и специалитет";
}

/** Курс по номеру семестра в названии группы: ИУ3-51Б → 3 курс. */
export function groupCourse(g: string): number | undefined {
  const sem = g.match(/-(\d)\d[А-ЯЁ]$/)?.[1];
  return sem ? Math.ceil(Number(sem) / 2) : undefined;
}

export const DAY_NAMES = [
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
] as const;

export const DAY_SHORT = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"] as const;

/**
 * Начало осеннего семестра — от него считается чередование недель:
 * первая учебная неделя — числитель, вторая — знаменатель и так далее.
 */
export const SEMESTER_START = "2026-09-01";

/** Понедельник недели, в которую попадает дата. */
export function mondayOf(d: Date): Date {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const shift = (m.getDay() + 6) % 7; // вс → 6, пн → 0
  m.setDate(m.getDate() - shift);
  return m;
}

/** Числитель или знаменатель для недели, содержащей указанную дату. */
export function weekKindOf(d: Date): "numerator" | "denominator" {
  return (weekNumberOf(d) - 1) % 2 === 0 ? "numerator" : "denominator";
}

export const TYPE_LABEL: Record<LessonType, string> = {
  lecture: "Лекция",
  seminar: "Семинар",
  lab: "Лабораторная",
  practice: "Практика",
  self_study: "Самостоятельная работа",
  other: "Занятие",
};

const KNOWN_TYPES = new Set<string>(Object.keys(TYPE_LABEL));

/** Неизвестный тип из выгрузки считаем семинаром — как в приложении. */
function lessonType(t: string): LessonType {
  return KNOWN_TYPES.has(t) ? (t as LessonType) : "seminar";
}

/** Номер учебной недели (первая — неделя 1 сентября). */
export function weekNumberOf(d: Date): number {
  const start = mondayOf(new Date(SEMESTER_START + "T12:00:00"));
  // round, а не floor: переход на летнее время в часовом поясе браузера
  // не должен сдвигать номер недели
  return Math.round((mondayOf(d).getTime() - start.getTime()) / (7 * 24 * 3600 * 1000)) + 1;
}

export const WEEK_LABEL: Record<WeekKind, string> = {
  all: "",
  numerator: "числитель",
  denominator: "знаменатель",
};

const slotByNumber = new Map(SLOTS.map((s) => [s.n, s]));

export function slotTime(n: number): Slot {
  return slotByNumber.get(n) ?? { n, from: "", to: "" };
}

/** «ИУ3-51Б (1 п/гр)» → { group: "ИУ3-51Б", subgroup: "1 п/гр" } */
function splitGroup(g: string): { group: string; subgroup?: string } {
  const m = g.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? { group: m[1], subgroup: m[2] } : { group: g.trim() };
}

const shortDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

/** Ограничения лабораторной по неделям и датам — человеческим языком. */
function labConditions(l: LabLesson): string[] {
  const out: string[] = [];
  if (l.weeks?.length) out.push(`${l.weeks.join(", ")} недели`);
  if (l.fromWeek) out.push(`с ${l.fromWeek}-й недели`);
  if (l.fromDate) out.push(`с ${shortDate.format(new Date(`${l.fromDate}T00:00:00`))}`);
  return out;
}

/** Идёт ли лабораторная в конкретную дату (учебная неделя, начало занятий). */
function labRunsOn(l: LabLesson, date: Date): boolean {
  const n = weekNumberOf(date);
  if (l.weeks && !l.weeks.includes(n)) return false;
  if (l.fromWeek && n < l.fromWeek) return false;
  if (l.fromDate) {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    if (day < new Date(`${l.fromDate}T00:00:00`)) return false;
  }
  return true;
}

function matchesWeek(w: WeekKind, week: WeekKind | "any") {
  return week === "any" || w === "all" || w === week;
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/**
 * Лабораторные кафедры у группы в день недели (1 — понедельник).
 * Если передана дата, отбрасываются занятия, которые в эту неделю не идут.
 */
function labsFor(group: string, day: number, week: WeekKind | "any", date?: Date): Lesson[] {
  return labs.lessons.flatMap((l) => {
    if (l.day !== day || !matchesWeek(l.week, week)) return [];
    if (date && !labRunsOn(l, date)) return [];
    const match = l.groups.map(splitGroup).find((g) => g.group === group);
    if (!match) return [];
    const details = [match.subgroup, l.note, ...labConditions(l)].filter(
      (s): s is string => Boolean(s)
    );
    return [
      {
        from: l.from,
        to: l.to,
        type: lessonType(l.type),
        title: l.title,
        teacher: l.teacher,
        room: l.room,
        week: l.week,
        isLab: true,
        details,
      },
    ];
  });
}

/**
 * Занятия группы на день недели (1 — понедельник): пары из ЛКС
 * и лабораторные кафедры. `week` фильтрует по числителю/знаменателю,
 * "any" — показать всё. `date` — конкретный день: по нему отсекаются
 * лабораторные, которые идут не каждую неделю или начинаются позже.
 */
export function lessonsFor(
  group: string,
  day: number,
  week: WeekKind | "any" = "any",
  date?: Date
): Lesson[] {
  const labLessons = labsFor(group, day, week, date);
  const lks = (schedule.groups[group]?.[String(day)] ?? [])
    .filter((l) => matchesWeek(l.week, week))
    .map((l): Lesson => {
      const slot = slotTime(l.slot);
      return {
        from: l.from ?? slot.from,
        to: l.to ?? slot.to,
        type: lessonType(l.type),
        title: l.title,
        teacher: l.teacher,
        room: l.room,
        week: l.week,
        // Время в названии отдельных занятий ФКиС расходится с сеткой ЛКС.
        details: /^ФКиС [0-9]{2}:[0-9]{2}/.test(l.title) && !l.title.includes(l.from ?? slot.from)
          ? ["Время в сетке и названии различается. Уточни начало у преподавателя."]
          : undefined,
      };
    })
    // Лабораторная кафедры вытесняет пару из ЛКС, если пересекается с ней
    // по времени и идёт в те же недели (как в приложении)
    .filter(
      (l) =>
        !labLessons.some(
          (lab) =>
            toMinutes(lab.from) < toMinutes(l.to) &&
            toMinutes(l.from) < toMinutes(lab.to) &&
            (lab.week === "all" || lab.week === l.week || lab.week === week)
        )
    );
  return [...lks, ...labLessons].sort(
    (a, b) => toMinutes(a.from) - toMinutes(b.from) || a.week.localeCompare(b.week)
  );
}

/** Есть ли у группы занятия в этот день (для точек в ленте дней). */
export function hasLessons(group: string, day: number, week: WeekKind | "any" = "any", date?: Date): boolean {
  return lessonsFor(group, day, week, date).length > 0;
}

/** Есть ли у группы лабораторные на стенде кафедры. */
export function hasLabs(group: string): boolean {
  return labs.lessons.some((l) => l.groups.some((g) => splitGroup(g).group === group));
}
