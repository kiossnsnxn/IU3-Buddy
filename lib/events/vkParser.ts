/**
 * Анонсы мероприятий из постов VK — порт VKEventParser.swift из приложения IU3.
 * Из текста поста достаём название, дату (с временем, если есть) и место.
 * Посты-отчёты, прошедшие даты и сроки подачи заявок отбрасываются.
 */

import { DAY_MS, mskDate, mskParts, startOfDay } from "./model";

export type Announcement = {
  title: string;
  start: number;
  end: number | null;
  location: string;
  /** Текст поста без VK-разметки — для описания. */
  body: string;
  /** В тексте было время начала, а не только дата. */
  hasTime: boolean;
};

type Mention = { start: number; end: number | null; isDeadline: boolean; hasTime: boolean };

// ── Словари ──

/** Без этих слов пост — не анонс («результаты объявят 20 октября»). */
const EVENT_WORDS = [
  "приглаша", "пройдёт", "пройдет", "состоится", "ждём", "ждем", "приходи",
  "регистрац", "мероприят", "встреч", "лекци", "мастер-класс", "турнир", "конкурс",
  "фестивал", "выезд", "ярмарк", "день открытых", "концерт", "квиз", "хакатон",
  "форум", "конференц", "экскурс", "соревнован", "чемпионат", "вечер", "кастинг",
  "семинар", "тренинг", "интенсив", "олимпиад", "показ", "спектакл", "игра ",
];

/** Отчёты о прошедшем: «подвели итоги», «как это было». */
const RESULT_WORDS = ["подвели итоги", "как это было", "фотоотчёт", "фотоотчет", "благодарим всех, кто", "розыгрыш"];

const DEADLINE_WORDS = [
  "до ", "по ", "дедлайн", "регистрац", "заявк", "приём", "прием", "срок",
  "не позднее", "успей", "продлится", "продлен", "подать", "отбор",
];

const WHEN_LABELS = ["когда", "дата", "дата и время", "время", "🗓", "📅", "⏰", "🕐", "🕰"];
const WHERE_LABELS = ["где", "место", "адрес", "место проведения", "📍"];

const MONTHS: [string, number][] = [
  ["январ", 1], ["феврал", 2], ["март", 3], ["апрел", 4], ["ма", 5], ["июн", 6],
  ["июл", 7], ["август", 8], ["сентябр", 9], ["октябр", 10], ["ноябр", 11], ["декабр", 12],
];

const W = "[\\p{L}\\p{N}_]";
const IS_LETTER = /\p{L}/u;
const IS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;
const IS_EMOJI = /\p{Emoji}/u;
const IS_EMOJI_PRESENTATION = /\p{Emoji_Presentation}/u;

const cache = new Map<string, RegExp>();
/** Регулярка без учёта регистра; `g` — для перебора совпадений. */
function regex(pattern: string, global = false): RegExp {
  const key = (global ? "g" : "") + pattern;
  let re = cache.get(key);
  if (!re) {
    re = new RegExp(pattern, global ? "giu" : "iu");
    cache.set(key, re);
  }
  re.lastIndex = 0;
  return re;
}

// ── Даты ──

const MONTH_PATTERN =
  "(январ[яь]|феврал[яь]|марта?|апрел[яь]|ма[яй]|июн[яь]|июл[яь]|августа?|сентябр[яь]|октябр[яь]|ноябр[яь]|декабр[яь])";
const TIME_PATTERN =
  "(?:\\s*,?\\s*(?:в|с)?\\s*(\\d{1,2})[:.](\\d{2})(?:\\s*(?:-|–|—|до)\\s*(\\d{1,2})[:.](\\d{2}))?)?";
const WORDY = `(?:с\\s+)?(\\d{1,2})(?:\\s+${MONTH_PATTERN})?(?:\\s*(?:-|–|—|по)\\s*(\\d{1,2}))?\\s+${MONTH_PATTERN}(?:\\s+(\\d{4}))?${TIME_PATTERN}`;
const NUMERIC = `(?<![\\d.])(\\d{1,2})(?:\\s*[-–]\\s*(\\d{1,2}))?\\.(\\d{2})(?:\\.(\\d{2,4}))?(?![\\d.])${TIME_PATTERN}`;

const int = (s: string | undefined) => (s === undefined ? null : parseInt(s, 10));

function monthNumber(name: string): number | null {
  const lower = name.toLowerCase();
  if (lower.startsWith("мар")) return 3;
  return MONTHS.find(([prefix]) => lower.startsWith(prefix))?.[1] ?? null;
}

function makeDate(
  day: number,
  month: number,
  year: number | null,
  hour: number | null,
  minute: number | null,
  postDate: number
): number | null {
  const postYear = mskParts(postDate).year;
  const h = hour !== null && hour >= 0 && hour <= 23 ? hour : 0;
  const m = minute !== null && minute >= 0 && minute <= 59 ? minute : 0;
  let date = mskDate(year ?? postYear, month, day, h, m);
  if (date === null) return null;
  if (year === null && date < postDate - 60 * DAY_MS) {
    date = mskDate(postYear + 1, month, day, h, m) ?? date;
  }
  return date;
}

function timeLater(text: string, after: number): [number | null, number | null] {
  const rest = text.slice(after);
  const nl = rest.indexOf("\n");
  const line = (nl === -1 ? rest : rest.slice(0, nl)).slice(0, 80);
  for (const pattern of [`начал${W}*\\s+в\\s+(\\d{1,2})[:.](\\d{2})`, "(?<!\\d)(\\d{1,2}):(\\d{2})"]) {
    const m = regex(pattern).exec(line);
    if (m) return [int(m[1]), int(m[2])];
  }
  return [null, null];
}

/** Дедлайн, если прямо перед датой стоит «до», «регистрация», «заявки». */
function isDeadline(text: string, location: number): boolean {
  const prefix = text.slice(Math.max(0, location - 40), location).toLowerCase();
  const parts = prefix.split(/[.!?\n]/).filter((s) => s.length > 0);
  const sentence = parts.length ? parts[parts.length - 1] : prefix;
  return DEADLINE_WORDS.some((w) => sentence.includes(w));
}

export function dateMentions(text: string, postDate: number): Mention[] {
  const result: Mention[] = [];

  for (const m of text.matchAll(regex(WORDY, true))) {
    const firstDay = int(m[1]);
    const endMonth = m[4] ? monthNumber(m[4]) : null;
    if (firstDay === null || endMonth === null) continue;
    const startMonth = (m[2] ? monthNumber(m[2]) : null) ?? endMonth;
    const endDay = int(m[3]);
    const year = int(m[5]);
    const time: [number | null, number | null] =
      m[6] !== undefined ? [int(m[6]), int(m[7])] : timeLater(text, m.index! + m[0].length);
    const endTime = [int(m[8]), int(m[9])];
    const start = makeDate(firstDay, startMonth, year, time[0], time[1], postDate);
    if (start === null) continue;
    let end: number | null = null;
    if (endDay !== null) {
      end = makeDate(endDay, endMonth, year, endTime[0] ?? 23, endTime[1] ?? 59, postDate);
    } else if (endTime[0] !== null) {
      end = makeDate(firstDay, startMonth, year, endTime[0], endTime[1], postDate);
    }
    if (end !== null && end < start) end = null;
    result.push({ start, end, isDeadline: isDeadline(text, m.index!), hasTime: time[0] !== null });
  }

  for (const m of text.matchAll(regex(NUMERIC, true))) {
    const day = int(m[1]);
    const month = int(m[3]);
    if (day === null || month === null || month < 1 || month > 12 || day < 1 || day > 31) continue;
    let year = int(m[4]);
    if (year !== null && year < 100) year += 2000;
    const time: [number | null, number | null] =
      m[5] !== undefined ? [int(m[5]), int(m[6])] : timeLater(text, m.index! + m[0].length);
    const start = makeDate(day, month, year, time[0], time[1], postDate);
    if (start === null) continue;
    const endDay = int(m[2]);
    const end = endDay !== null ? makeDate(endDay, month, year, 23, 59, postDate) : null;
    result.push({
      start,
      end: end !== null && end > start ? end : null,
      isDeadline: isDeadline(text, m.index!),
      hasTime: time[0] !== null,
    });
  }
  return result;
}

// ── Текст ──

/** «[club123|Студсовет]» → «Студсовет», хештеги и ссылки vk.cc остаются. */
export function stripMarkup(text: string): string {
  return text.replace(/\[[^|\]\n]+\|([^\]\n]+)\]/g, "$1");
}

/** Сокращения, после которых точка не заканчивает предложение. */
const ABBREVIATIONS = new Set([
  "им", "гг", "ул", "пр", "просп", "пер", "наб", "пл", "ст", "ауд", "корп", "стр", "каб", "эт",
  "проф", "акад", "доц", "канд", "техн", "наук", "зав", "зам", "тел", "руб", "тыс", "млн", "млрд",
  "мин", "сек", "напр", "др", "см", "вкл", "max", "min",
]);

/** Конец первого предложения: индекс символа (в массиве символов) или null. */
function firstSentenceEnd(chars: string[]): number | null {
  for (let i = 15; i < chars.length - 1; i++) {
    const ch = chars[i];
    if (chars[i + 1] !== " ") continue;
    if (IS_EMOJI_PRESENTATION.test(ch)) {
      const following = chars.slice(i + 1).find((c) => c !== " ");
      if (following && following === following.toUpperCase() && following !== following.toLowerCase()) return i;
      continue;
    }
    if (!".?!".includes(ch)) continue;
    if (ch === ".") {
      let j = i - 1;
      let word = "";
      while (j >= 0 && IS_LETTER.test(chars[j])) word = chars[j--] + word;
      if (word.length === 1 || ABBREVIATIONS.has(word.toLowerCase())) continue;
    }
    return i;
  }
  return null;
}

const TEASER_STARTS = [
  "не знаешь", "хочешь", "давно хотел", "веришь", "а ты", "ты ", "мечтаешь", "любишь",
  "не попал", "поешь", "думаешь", "устал", "успей", "регистрация на", "открыта регистрация", "небольшое изменение",
];

/** Вид мероприятия для названия, если в кавычках стоит компания. */
const EVENT_KINDS: [string, string][] = [
  [`ярмарк${W}*\\s+вакансий`, "Ярмарка вакансий"],
  [`ярмарк${W}*\\s+стажировок`, "Ярмарка стажировок"],
  ["день\\s+открытых\\s+дверей", "День открытых дверей"],
  ["день\\s+карьеры", "День карьеры"],
  ["хакатон", "Хакатон"],
  ["мастер-класс", "Мастер-класс"],
  ["конференци", "Конференция"],
  ["форум", "Форум"],
  ["экскурси", "Экскурсия"],
  ["лекци", "Лекция"],
  ["встреч", "Встреча"],
];

function eventKind(text: string): string | null {
  let best: [number, string] | null = null;
  for (const [pattern, name] of EVENT_KINDS) {
    const m = regex(pattern).exec(text);
    if (m && (best === null || m.index < best[0])) best = [m.index, name];
  }
  return best?.[1] ?? null;
}

function firstQuoted(text: string): { name: string; isOrganization: boolean } | null {
  const placeMarkers = ["уц ", "дк ", "отел", "центр", "комплекс", "кластер"];
  const matches = [...text.matchAll(regex("«([^«»\\n]{4,60})»", true))];
  const match = matches.find((m) => {
    const before = text.slice(Math.max(0, m.index! - 12), m.index!).toLowerCase();
    return !placeMarkers.some((p) => before.includes(p));
  });
  if (!match) return null;
  const name = match[1].trim();
  const before = text.slice(Math.max(0, match.index! - 20), match.index!).toLowerCase();
  const isOrganization =
    ["пао ", "оао ", "ооо ", "ао ", "компани", "группа компаний", "корпораци"].some((s) => before.endsWith(s)) ||
    before.includes("компани");
  return { name: name.charAt(0).toUpperCase() + name.slice(1), isOrganization };
}

/** Строка без эмодзи, хештегов и ведущих/хвостовых значков. */
function cleanLine(line: string): string {
  const kept = Array.from(line)
    .filter((ch) => {
      const cp = ch.codePointAt(0)!;
      if (cp === 0xfe0f || cp === 0x200d) return false;
      return !(IS_EMOJI_PRESENTATION.test(ch) || (IS_EMOJI.test(ch) && cp > 0x238c));
    })
    .join("");
  return kept
    .replace(/#[\p{L}\d_@]+/gu, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s▪•\-—–:!|]+|[\s▪•\-—–:!|]+$/g, "");
}

const charCount = (s: string) => Array.from(s).length;

export function makeTitle(text: string): string {
  let line =
    text
      .split("\n")
      .filter((l) => l.length > 0)
      .map(cleanLine)
      .find((l) => charCount(l) >= 6) ?? "";
  const lower = line.toLowerCase();
  const isTeaser =
    line.endsWith("?") || line.endsWith("…") || charCount(line) > 90 || TEASER_STARTS.some((s) => lower.startsWith(s));
  const isQuotedQuestion = line.endsWith("?") && charCount(line) <= 60 && line.includes("«");
  if (isTeaser && !isQuotedQuestion) {
    const quoted = firstQuoted(Array.from(text).slice(0, 400).join(""));
    if (quoted) {
      const kindName = quoted.isOrganization ? eventKind(text) : null;
      line = kindName ? `${kindName} «${quoted.name}»` : quoted.name;
    }
  }
  let chars = Array.from(line);
  if (chars.length > 60) {
    const end = firstSentenceEnd(chars);
    if (end !== null) chars = chars.slice(0, end + 1);
  }
  if (chars.length <= 90) return chars.join("");
  const cut = chars.slice(0, 90).join("");
  const space = cut.lastIndexOf(" ");
  return (space >= 0 ? cut.slice(0, space) : cut) + "…";
}

/** Место — не дата («📍 16–18 октября») и не обрывок («30»). */
function isPlausibleLocation(location: string, postDate: number): boolean {
  const letters = Array.from(location).filter((c) => IS_LETTER.test(c)).length;
  return letters >= 4 && dateMentions(location, postDate).length === 0;
}

function cleanLeading(line: string): string {
  const chars = Array.from(line);
  const i = chars.findIndex((c) => IS_LETTER_OR_NUMBER.test(c));
  return i === -1 ? "" : chars.slice(i).join("");
}

function trimLabel(line: string): string {
  const chars = Array.from(line);
  const colon = chars.findIndex((c) => c === ":" || c === "—" || c === "?");
  if (colon === -1 || colon > 18) return line;
  return chars.slice(colon + 1).join("").trim();
}

/** Строка вида «🔻 Когда: 16 октября, 18:00» или «📍 ГЗ, ауд. 501». */
function labeledLine(text: string, labels: string[], accept: (line: string) => boolean = () => true): string | null {
  for (const raw of text.split("\n").filter((l) => l.length > 0)) {
    const line = cleanLeading(raw);
    const lower = line.toLowerCase();
    for (const label of labels) {
      const isLabel = IS_EMOJI.test(Array.from(label)[0]) && !/^[\p{L}\p{N}]/u.test(label)
        ? raw.includes(label)
        : [":", "?", " —", " -", " и "].some((s) => lower.startsWith(label + s));
      if (isLabel && Array.from(trimLabel(line)).filter((c) => IS_LETTER_OR_NUMBER.test(c)).length >= 2 && accept(line)) {
        return line;
      }
    }
  }
  return null;
}

export function parseAnnouncement(text: string, postDate: number, now = Date.now()): Announcement | null {
  const clean = stripMarkup(text);
  const lower = clean.toLowerCase();
  if (!EVENT_WORDS.some((w) => lower.includes(w)) || RESULT_WORDS.some((w) => lower.includes(w))) return null;

  const scope = labeledLine(clean, WHEN_LABELS) ?? clean;
  const isLabeled = scope !== clean;

  const startOfToday = startOfDay(now);
  const candidates = dateMentions(scope, postDate)
    .filter((m) => isLabeled || !m.isDeadline)
    .filter((m) => (m.end ?? m.start) >= startOfToday)
    .filter((m) => m.start < now + 120 * DAY_MS);
  if (candidates.length === 0) return null;
  const firstDay = Math.min(...candidates.map((m) => startOfDay(m.start)));
  const sameDay = candidates.filter((m) => startOfDay(m.start) === firstDay);
  const best = sameDay.find((m) => m.hasTime) ?? sameDay.reduce((a, b) => (b.start < a.start ? b : a));

  const title = makeTitle(clean);
  const labeled = labeledLine(clean, WHERE_LABELS, (l) => isPlausibleLocation(trimLabel(l), postDate));
  const location = labeled !== null ? trimLabel(labeled) : "";
  if (charCount(title) < 6) return null;

  return {
    title,
    start: best.start,
    end: best.end,
    location: isPlausibleLocation(location, postDate) ? location : "",
    body: clean.trim(),
    hasTime: best.hasTime,
  };
}
