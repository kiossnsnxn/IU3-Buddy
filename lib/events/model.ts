/**
 * Модель события афиши — порт EventModels.swift из приложения IU3.
 * Даты храним числом (мс с эпохи), чтобы события без потерь клались в кэш.
 * День события всегда считаем по Москве (UTC+3, без перехода на летнее время).
 */

export type EventSource = "featured" | "bmstu" | "vk" | "sport";

export type EventCategory =
  | "Академическое"
  | "Культурное"
  | "Спортивное"
  | "Социальное"
  | "Карьера"
  | "Технологии"
  | "Развлечения";

/** Цвета рубрик — те же, что EventCategory.color в приложении. */
export const CATEGORY_COLOR: Record<EventCategory, string> = {
  Академическое: "#3498DB",
  Культурное: "#E74C3C",
  Спортивное: "#2ECC71",
  Социальное: "#F39C12",
  Карьера: "#9B59B6",
  Технологии: "#1ABC9C",
  Развлечения: "#E91E63",
};

export const CATEGORY_ORDER: EventCategory[] = [
  "Академическое",
  "Культурное",
  "Спортивное",
  "Социальное",
  "Карьера",
  "Технологии",
  "Развлечения",
];

export const SOURCE_LABEL: Record<EventSource, string> = {
  featured: "Подборка",
  bmstu: "Сайт МГТУ",
  sport: "Спортклуб",
  vk: "ВКонтакте",
};

/** Лайки, репосты и просмотры поста-анонса. */
export type EventEngagement = { likes: number; reposts: number; views: number };

export type IU3Event = {
  id: string;
  title: string;
  /** Описание в HTML (перед выводом проходит санитайзер). */
  description: string;
  /** Начало мероприятия. */
  date: number;
  /** Окончание; у конкурсов и наборов — последний день приёма заявок. */
  endDate: number | null;
  location: string;
  organizer: string;
  imageURL: string | null;
  category: EventCategory;
  /** Идентификатор в афише bmstu.ru: по нему грузится карточка. */
  slug: string | null;
  tags: string[];
  /** Страница источника, если это не афиша bmstu.ru. */
  link: string | null;
  source: EventSource;
  isAllDay: boolean;
  registrationURL: string | null;
  registrationDeadline: number | null;
  engagement: EventEngagement | null;
};

/** Полная карточка события из афиши bmstu.ru (`/events/{slug}`). */
export type EventDetails = {
  contentHTML: string;
  imageURL: string | null;
  registrationTitle: string | null;
  registrationURL: string | null;
};

// ── Московский календарь ──

export const DAY_MS = 86_400_000;
const MSK_OFFSET = 3 * 3_600_000;

/** Компоненты даты по Москве. */
export function mskParts(ms: number) {
  const d = new Date(ms + MSK_OFFSET);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

/** Момент по московским компонентам; null, если такой даты нет (31 февраля). */
export function mskDate(year: number, month: number, day: number, hour = 0, minute = 0): number | null {
  const ms = Date.UTC(year, month - 1, day, hour, minute) - MSK_OFFSET;
  const p = mskParts(ms);
  return p.day === day && p.month === month ? ms : null;
}

export function startOfDay(ms: number): number {
  return Math.floor((ms + MSK_OFFSET) / DAY_MS) * DAY_MS - MSK_OFFSET;
}

/** Последняя секунда дня, в который попадает момент. */
export function endOfDay(ms: number): number {
  return startOfDay(ms) + DAY_MS - 1000;
}

export function isSameDay(a: number, b: number): boolean {
  return startOfDay(a) === startOfDay(b);
}

/** Сколько календарных дней от `from` до `to` (по Москве). */
export function daysBetween(from: number, to: number): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
}

// ── Вычисляемые свойства события ──

export function finishDate(e: IU3Event): number {
  const end = e.endDate ?? e.date;
  return e.isAllDay ? endOfDay(end) : end;
}

export function visibleUntil(e: IU3Event): number {
  return endOfDay(e.endDate ?? e.date);
}

/** Событие ушло из афиши: его последний день закончился. */
export function isOver(e: IU3Event, now = Date.now()): boolean {
  return visibleUntil(e) < now;
}

/** Начинается сегодня или позже — такие идут в ленте по времени начала. */
export function startsTodayOrLater(e: IU3Event, now = Date.now()): boolean {
  return e.date >= startOfDay(now);
}

const W = "[\\p{L}\\p{N}_]";
const MATCH_RE = new RegExp(`волейбол|баскетбол|футбол|хоккей|гандбол|(?<!${W})матч|(?<!${W})vs(?!${W})|принимает «`, "iu");
const TOURNAMENT_RE = /турнир|кубок|первенств|соревновани/iu;

/** У спортивных матчей сайты ставят окончание «с запасом» — показываем только начало. */
export function isSportsMatch(e: IU3Event): boolean {
  return MATCH_RE.test(e.title) && !TOURNAMENT_RE.test(e.title);
}

export function displayedEndDate(e: IU3Event): number | null {
  return isSportsMatch(e) ? null : e.endDate;
}

export type EventStatus = "upcoming" | "ongoing" | "finished";

export function eventStatus(e: IU3Event, now = Date.now()): EventStatus {
  if (e.date > now) return "upcoming";
  return finishDate(e) >= now ? "ongoing" : "finished";
}

/** Страница события: в афише bmstu.ru или на сайте-источнике. */
export function pageURL(e: IU3Event): string | null {
  return e.link ?? (e.slug ? `https://bmstu.ru/events/${e.slug}` : null);
}

// ── Текст ──

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»",
  mdash: "—", ndash: "–", hellip: "…", bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’",
  shy: "", thinsp: " ", ensp: " ", emsp: " ", deg: "°", times: "×", minus: "−",
  copy: "©", reg: "®", trade: "™", middot: "·", bull: "•", numero: "№",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

/** HTML → простой текст (как HTMLText.plain в приложении). */
export function plainText(html: string): string {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h\d)>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t ]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

export function escapeHTML(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Поиск по событию: все слова запроса есть в названии, месте, организаторе, рубриках или тексте. */
export function matchesQuery(e: IU3Event, query: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = norm([e.title, e.location, e.organizer, e.tags.join(" "), plainText(e.description)].join(" "));
  return words.every((w) => haystack.includes(w));
}

/** FNV-1a — стабильный короткий хэш для id событий без slug. */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

/** id как в приложении: из slug, иначе из «название | день | место». */
export function makeEventId(slug: string | null, title: string, date: number, location: string): string {
  if (slug) return slug;
  return "e" + fnv1a(`${title}|${Math.floor(date / DAY_MS)}|${location}`);
}

// ── Форматирование дат (AppDateFormat.eventRange) ──

const MONTHS_GEN = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

function fmtDay(ms: number, withMonth = true): string {
  const p = mskParts(ms);
  if (!withMonth) return String(p.day);
  const sameYear = p.year === mskParts(Date.now()).year;
  return sameYear ? `${p.day} ${MONTHS_GEN[p.month - 1]}` : `${p.day} ${MONTHS_GEN[p.month - 1]} ${p.year}`;
}

function fmtTime(ms: number): string {
  const p = mskParts(ms);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

export function formatRange(start: number, end: number | null, withTime = false): string {
  if (end === null || end <= start) return withTime ? `${fmtDay(start)}, ${fmtTime(start)}` : fmtDay(start);
  if (isSameDay(start, end)) return withTime ? `${fmtDay(start)}, ${fmtTime(start)}–${fmtTime(end)}` : fmtDay(start);
  const a = mskParts(start);
  const b = mskParts(end);
  const sameMonth = a.year === b.year && a.month === b.month;
  return sameMonth ? `${fmtDay(start, false)}–${fmtDay(end)}` : `${fmtDay(start)} – ${fmtDay(end)}`;
}

export function eventRange(e: IU3Event, withTime = false): string {
  return formatRange(e.date, displayedEndDate(e), withTime && !e.isAllDay);
}

export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return few;
  return many;
}

/** «Сегодня», «Через 5 дней», «Идёт, завершится 11 ноября» — чтобы не считать в уме. */
export function dateSubtitle(e: IU3Event, now = Date.now()): string {
  switch (eventStatus(e, now)) {
    case "upcoming": {
      const days = daysBetween(now, e.date);
      if (days <= 0) return "Сегодня";
      if (days === 1) return "Завтра";
      return `Через ${days} ${plural(days, "день", "дня", "дней")}`;
    }
    case "ongoing": {
      const end = displayedEndDate(e);
      return end === null ? "Идёт сейчас" : `Идёт, завершится ${formatRange(end, null)}`;
    }
    default:
      return "Мероприятие завершилось";
  }
}
