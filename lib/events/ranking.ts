/**
 * Порт EventRanking.swift и FacultyFilter.swift из приложения IU3:
 * «умный порядок» событий и отсев чужих факультетов и узких тем.
 *
 * В JS `\b` и `\w` не понимают кириллицу, поэтому границы слов
 * собраны из Unicode-классов (`\p{L}`, `\p{N}`).
 */

import {
  daysBetween,
  finishDate,
  type EventEngagement,
  type IU3Event,
} from "./model";

// ── Фильтр факультетов ──

/** Слово без учёта регистра без флага i — для частей, где код факультета регистрозависим. */
function ci(word: string): string {
  return Array.from(word)
    .map((ch) => (ch.toLowerCase() !== ch.toUpperCase() ? `[${ch.toLowerCase()}${ch.toUpperCase()}]` : ch))
    .join("");
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const UNAMBIGUOUS = ["МТ", "ГУИМЦ", "ИБМ", "БМТ", "РЛ", "ФН", "СГН", "ЮР", "РКТ", "ИСОТ", "ОЭ"];
const AMBIGUOUS = ["РК", "СМ", "Э", "Л", "ПС", "АК"];
const FACULTY_NAMES = [
  "Машиностроительные технологии", "Специальное машиностроение", "Энергомашиностроение",
  "Робототехника и комплексная автоматизация", "Радиоэлектроника и лазерная техника",
  "Биомедицинская техника", "Фундаментальные науки", "Инженерный бизнес и менеджмент",
  "Социальные и гуманитарные науки", "Лингвистика", "Юридический", "Аэрокосмический",
  "Оптико-электронное приборостроение", "Ракетно-космическая техника",
];
const W = "[\\p{L}\\p{N}_]";
const BEFORE_CODE = `(?:${["кубок", "кубка"].map(ci).join("|")}|${["спартакиад", "первенств", "факультет", "студент", "команд"]
  .map((w) => ci(w) + W + "*")
  .join("|")})\\s+«?`;

const FOREIGN_PATTERNS: RegExp[] = [
  ...UNAMBIGUOUS.map((c) => new RegExp(`(?<![\\p{L}\\d])${escapeRe(c)}(?![\\p{L}])`, "u")),
  ...AMBIGUOUS.map((c) => {
    const code = escapeRe(c);
    return new RegExp(`(${BEFORE_CODE}${code}(?![\\p{L}]))|((?<![\\p{L}])${code}-?\\d{1,2}(?!\\d))`, "u");
  }),
  new RegExp(`факультет${W}*\\s+«?(${FACULTY_NAMES.map(escapeRe).join("|")})`, "iu"),
];
const IU_RE = /(?<![\p{L}])ИУ(?![\p{L}])/u;
const NARROW_PATTERNS = [/(?<![\p{L}])вуц(?![\p{L}])/iu, new RegExp(`военн${W}*\\s+учебн${W}*\\s+центр`, "iu")];

/** true — текст явно адресован другому факультету и не касается ИУ. */
export function isForeignFaculty(text: string): boolean {
  if (IU_RE.test(text) || text.toLowerCase().includes("информатика и системы управления")) return false;
  return FOREIGN_PATTERNS.some((re) => re.test(text));
}

/** Узкая тема вроде ВУЦ. */
export function isNarrowTopic(text: string): boolean {
  return NARROW_PATTERNS.some((re) => re.test(text));
}

/** Не чужой факультет и не узкая тема (её ищем и в начале анонса). */
export function isRelevant(e: IU3Event): boolean {
  return !isForeignFaculty(e.title) && !isNarrowTopic(e.title + " " + e.description.slice(0, 300));
}

// ── Умный порядок ──

const FLAGSHIP = /конгресс|форум|саммит/u;
const CONFERENCE = /конференци|хакатон|олимпиад|фестивал/u;
const SCALE = /международн|всероссийск|всемирн/u;
const CALL = /при[её]м заявок|открыт набор|набирает|набор на|стипенди|вакансии|продление/u;
const CLUB_MATCH = /(мгту|бауманк[аи])\s*(vs|—|–|-)\s|бауманка принимает/u;
const DIGEST = /дайджест|пульс недели|анонсы недели|афиша недели/u;
/** «В Казани пройдёт…» — событие не в Москве. */
const OTHER_CITY = /^в\s+(?!бауманк|мгту|москв)[а-яё-]+\s+пройд/u;
const SCHOOL = /школьник|абитуриент|поступающ|\d{1,2}\s*[–-]\s*\d{1,2}\s*класс/u;

/** Однодневное событие через `days` дней. */
function dayValue(days: number): number {
  if (days <= 0) return 100;
  if (days === 1) return 75;
  if (days === 2) return 60;
  if (days <= 7) return 50 - 2 * days;
  return 20;
}

export function urgency(e: IU3Event, now: number): number {
  const startDay = daysBetween(now, e.date);
  const lastDay = daysBetween(now, finishDate(e));
  const span = lastDay - startDay;
  if (finishDate(e) < now) return -40;
  if (span === 0) return dayValue(startDay);
  if (span > 14) return lastDay <= 1 ? 50 : 15;
  if (startDay > 0) return dayValue(startDay) - 20;
  if (lastDay === 0) return 70;
  if (lastDay === 1) return 65;
  return span <= 7 ? 60 : 35;
}

export function popularity(engagement: EventEngagement | null): number {
  if (!engagement) return 0;
  const reactions = engagement.likes + 3 * engagement.reposts + engagement.views / 200;
  return Math.min(20, 7 * Math.log10(1 + reactions));
}

export function isVolleyballClubMatch(e: IU3Event): boolean {
  const title = e.title.toLowerCase();
  const text = (title + " " + e.description.slice(0, 300)).toLowerCase();
  if (!text.includes("волейбол")) return false;
  return text.includes("суперлиг") || CLUB_MATCH.test(title);
}

export function prominence(e: IU3Event): number {
  if (isVolleyballClubMatch(e)) return 25;
  if (e.source === "sport") return 0;
  const title = e.title.toLowerCase();
  let score = 0;
  if (FLAGSHIP.test(title)) score += 30;
  else if (CONFERENCE.test(title)) score += 15;
  if (SCALE.test(title)) score += 10;
  return score;
}

/** Не мероприятие, а объявление: приём заявок, стипендия, набор, подборка анонсов. */
export function kind(e: IU3Event): number {
  const title = e.title.toLowerCase();
  const lead = (title + " " + e.description.slice(0, 200)).toLowerCase();
  if (DIGEST.test(title)) return -60;
  let score = 0;
  if (CALL.test(lead)) score -= 35;
  if (OTHER_CITY.test(title)) score -= 20;
  return score;
}

/** Объявление о приёме заявок — в «Все события» идёт после настоящих мероприятий. */
export function isOpenCall(e: IU3Event): boolean {
  return CALL.test(e.title.toLowerCase());
}

export function isForApplicants(e: IU3Event): boolean {
  if (e.tags.includes("Поступающим")) return true;
  const text = (e.title + " " + e.description.slice(0, 400)).toLowerCase();
  return SCHOOL.test(text);
}

/**
 * Адресат: на сайте роли пользователя нет — ведём себя как приложение
 * без выбранной роли (события для абитуриентов чуть ниже).
 */
export function audience(e: IU3Event): number {
  return isForApplicants(e) ? -20 : 0;
}

export function score(e: IU3Event, now: number): number {
  return (
    urgency(e, now) + popularity(e.engagement) + audience(e) + prominence(e) + kind(e) +
    (e.source === "featured" ? 10 : 0)
  );
}

export function rank(events: IU3Event[], now: number): IU3Event[] {
  return events
    .map((event) => ({ event, score: score(event, now) }))
    .sort((a, b) => (a.score !== b.score ? b.score - a.score : a.event.date - b.event.date))
    .map((x) => x.event);
}
