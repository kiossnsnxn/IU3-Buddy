/**
 * Источники афиши — порт BMSTUEventsAPI, BMSTUSportEventsAPI,
 * FeaturedEventsSource и VKEventsSource из приложения IU3.
 *
 * Всё грузится из браузера (сайт — статический экспорт):
 *  - афиша bmstu.ru и спортклуб отдают CORS-заголовки → обычный fetch;
 *  - у VK CORS нет → JSONP (lib/vk.ts);
 *  - курируемая подборка встроена в сборку (в приложении remoteURL = nil).
 * Telegram и ленты BigTech в браузере недоступны (нет CORS) и на сайте не используются.
 */

import { jsonp, VK } from "../vk";
import featuredJson from "./featured_events.json";
import { parseAnnouncement } from "./vkParser";
import { isForeignFaculty } from "./ranking";
import {
  DAY_MS,
  endOfDay,
  escapeHTML,
  makeEventId,
  mskDate,
  plainText,
  type EventCategory,
  type EventDetails,
  type IU3Event,
} from "./model";

const TIMEOUT_MS = 20_000;

async function getJSON<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // Без лишних заголовков: так запрос «простой» и обходится без preflight
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

const str = (v: unknown): string | null =>
  typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : null;

function makeEvent(
  e: Omit<IU3Event, "id" | "tags" | "registrationURL" | "registrationDeadline" | "engagement" | "link" | "slug"> &
    Partial<IU3Event>
): IU3Event {
  return {
    slug: null,
    tags: [],
    link: null,
    registrationURL: null,
    registrationDeadline: null,
    engagement: null,
    ...e,
    id: makeEventId(e.slug ?? null, e.title, e.date, e.location),
  };
}

// ── Афиша bmstu.ru ──

const BMSTU_API = "https://api.www.bmstu.ru";

const MONTHS: Record<string, number> = {
  января: 1, февраля: 2, марта: 3, апреля: 4, мая: 5, июня: 6,
  июля: 7, августа: 8, сентября: 9, октября: 10, ноября: 11, декабря: 12,
};

type DatePart = { day?: unknown; month?: unknown; year?: unknown; time?: unknown };

/** Дата в афише разбита на части: «11», «октября», «2026», «10:00» — по Москве. */
function parseDatePart(part: DatePart | undefined): number | null {
  if (!part) return null;
  const day = parseInt(str(part.day) ?? "", 10);
  const month = MONTHS[(str(part.month) ?? "").toLowerCase()];
  const year = parseInt(str(part.year) ?? "", 10);
  if (!day || !month || !year) return null;
  const [h, m] = (str(part.time) ?? "").split(":").map((x) => parseInt(x, 10));
  return mskDate(year, month, day, Number.isFinite(h) ? h : 0, Number.isFinite(m) ? m : 0);
}

export function cleanBmstuTitle(raw: string): string {
  const title = raw.trim();
  const prefixes = [
    "Открыта регистрация на ", "Открыта регистрация на ",
    "Открыта регистрация в ", "Открыта регистрация в ",
  ];
  const prefix = prefixes.find((p) => title.startsWith(p));
  if (!prefix) return title;
  const rest = title.slice(prefix.length);
  return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : title;
}

function bmstuCategory(tags: string[]): EventCategory {
  if (tags.includes("Наука")) return "Академическое";
  if (tags.includes("Культура и спорт")) return "Культурное";
  if (tags.includes("Выпускникам") || tags.includes("Сотрудничество")) return "Карьера";
  return "Социальное";
}

type BmstuItem = {
  slug?: string;
  title?: string;
  datetime?: DatePart[];
  location?: string | null;
  imagePreview?: string | null;
  tags?: { title?: string }[];
};

/** Актуальные события — те же, что на вкладке «Актуальные» bmstu.ru/afisha. */
export async function fetchBmstuEvents(): Promise<IU3Event[]> {
  const list = await getJSON<{ items?: BmstuItem[] }>(`${BMSTU_API}/events?limit=100&offset=0&is_actual=1`);
  const items = Array.isArray(list.items) ? list.items : [];
  const events: IU3Event[] = [];
  for (const item of items) {
    if (!item || typeof item.slug !== "string" || typeof item.title !== "string") continue;
    const parts = Array.isArray(item.datetime) ? item.datetime : [];
    const start = parseDatePart(parts[0]);
    if (start === null) continue;
    const end = parseDatePart(parts[1]);
    const tags = (Array.isArray(item.tags) ? item.tags : [])
      .map((t) => t?.title)
      .filter((t): t is string => typeof t === "string");
    events.push(
      makeEvent({
        title: cleanBmstuTitle(item.title),
        description: "",
        date: start,
        endDate: end === null ? null : Math.max(end, start),
        location: (item.location ?? "").trim(),
        organizer: "МГТУ им. Н.Э. Баумана",
        imageURL: item.imagePreview || null,
        category: bmstuCategory(tags),
        slug: item.slug,
        tags,
        source: "bmstu",
        isAllDay: !(str(parts[0]?.time) ?? ""),
      })
    );
  }
  if (events.length === 0 && items.length > 0) throw new Error("bmstu.ru: unknown date format");
  return events;
}

type BmstuDetail = {
  title?: string;
  preview_text?: unknown;
  content?: unknown;
  image?: unknown;
  location?: unknown;
  calendarDatetime?: unknown;
  tags?: { title?: string }[];
  registration?: { is_need_registration?: unknown; title?: unknown; url?: unknown } | null;
};

/** «20261104T170000GMT+3» — момент по Москве. */
function parseCalendarStamp(s: string | undefined): number | null {
  const m = s?.match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
  return m ? mskDate(+m[1], +m[2], +m[3], +m[4], +m[5]) : null;
}

/**
 * Полная карточка события bmstu.ru. Кроме описания возвращает и само событие —
 * оно нужно, если ссылку открыли, а в текущей афише такого события уже нет.
 */
export async function fetchBmstuDetails(slug: string): Promise<{ details: EventDetails; event: IU3Event | null }> {
  const item = await getJSON<BmstuDetail>(`${BMSTU_API}/events/${encodeURIComponent(slug)}`);
  const reg = item.registration ?? null;
  const flag = reg?.is_need_registration;
  const needs = flag === true || str(flag) === "1" || str(flag)?.toLowerCase() === "true";
  const details: EventDetails = {
    contentHTML: str(item.content) || str(item.preview_text) || "",
    imageURL: str(item.image) || null,
    registrationTitle: str(reg?.title) || null,
    registrationURL: needs ? str(reg?.url)?.trim() || null : null,
  };

  let event: IU3Event | null = null;
  const [from, to] = (str(item.calendarDatetime) ?? "").split("/");
  const start = parseCalendarStamp(from);
  if (typeof item.title === "string" && start !== null) {
    const end = parseCalendarStamp(to);
    const tags = (Array.isArray(item.tags) ? item.tags : [])
      .map((t) => t?.title)
      .filter((t): t is string => typeof t === "string");
    event = makeEvent({
      title: cleanBmstuTitle(item.title),
      description: "",
      date: start,
      endDate: end === null ? null : Math.max(end, start),
      location: (str(item.location) ?? "").trim(),
      organizer: "МГТУ им. Н.Э. Баумана",
      imageURL: details.imageURL,
      category: bmstuCategory(tags),
      slug,
      tags,
      source: "bmstu",
      isAllDay: false,
    });
  }
  return { details, event };
}

// ── Спортклуб (CMS спортивных порталов) ──

const SPORT_API = "https://api-cms-proxy.bmstu.ru/events";
const SPORT_SITE = "https://sport.bmstu.ru";

type SportItem = {
  title?: string;
  announcement?: string | null;
  description?: string | null;
  address?: string | null;
  images?: { url?: string }[] | null;
  start_datetime?: string | null;
  end_datetime?: string | null;
  occurrences?: { date?: string | null; end_date?: string | null }[] | null;
  points?: { key?: unknown; value?: unknown }[] | null;
};

const BW = "[\\p{L}\\p{N}_]";
/** Служебные записи CMS: номера групп, даты в названии, ВУЦ, резервные дни, волонтёры. */
const SPORT_SERVICE_PATTERNS = [
  `(?<!${BW})\\d{6}(?!${BW})`,
  `(?<!${BW})\\d{1,2}(-\\d{1,2})?\\.\\d{1,2}(\\.\\d{2,4})?(?!${BW})`,
  `^\\s*(вуц|мф)(?!${BW})`,
  `(?<!${BW})вуц(?!${BW})`,
  `^\\s*болельщики(?!${BW})`,
  "10\\s*000\\s*шагов",
  `(?<!${BW})доп(?!${BW})`,
  "резервн",
  "волонт[её]р",
].map((p) => new RegExp(p, "iu"));
const SPORT_TEST_RE = /(?<![\p{L}])тест(ов[\p{L}\p{N}_]*)?(?![\p{L}])/iu;

export function isPublicSportAnnouncement(title: string, hasImage: boolean): boolean {
  if (!hasImage) return false;
  return !SPORT_SERVICE_PATTERNS.some((re) => re.test(title));
}

/** «2026-10-23T15:00:00.000000+03:00» — микросекунды отбрасываем. */
function parseISO(s: string | null | undefined): number | null {
  if (!s) return null;
  const ms = Date.parse(s.replace(/\.\d+(?=[+-]\d|Z|$)/, ""));
  return Number.isFinite(ms) ? ms : null;
}

/** Отбрасываем заглушки вроде «<p>111</p>». */
function meaningfulHTML(html: string | null | undefined): string | null {
  return html && plainText(html).trim().length >= 15 ? html : null;
}

function pointsWord(value: string): string {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n)) return "балла";
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "балл";
  if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return "балла";
  return "баллов";
}

export async function fetchSportEvents(): Promise<IU3Event[]> {
  const items = await getJSON<SportItem[]>(SPORT_API);
  if (!Array.isArray(items)) throw new Error("sport: unexpected response");
  const now = Date.now();
  const events: IU3Event[] = [];
  for (const item of items) {
    const title = (item?.title ?? "").trim();
    const images = Array.isArray(item.images) ? item.images.filter((i) => typeof i?.url === "string") : [];
    if (!title || SPORT_TEST_RE.test(title) || !isPublicSportAnnouncement(title, images.length > 0)) continue;

    const sessions = (Array.isArray(item.occurrences) ? item.occurrences : [])
      .map((o) => [parseISO(o?.date), parseISO(o?.end_date)] as const)
      .filter((s): s is readonly [number, number | null] => s[0] !== null);
    const baseStart = parseISO(item.start_datetime);
    const base = baseStart !== null ? [[baseStart, parseISO(item.end_datetime)] as const] : [];
    const upcoming = (sessions.length ? sessions : base).filter(([s, e]) => endOfDay(e ?? s) >= now);
    if (upcoming.length === 0) continue;
    const [start, end] = upcoming.reduce((a, b) => (b[0] < a[0] ? b : a));

    const tags = ["Спорт"];
    const points = (Array.isArray(item.points) ? item.points : []).find((p) => str(p?.key) === "За участие");
    const value = str(points?.value);
    if (value) tags.push(`+${value} ${pointsWord(value)} по физкультуре`);

    events.push(
      makeEvent({
        title,
        description: meaningfulHTML(item.description) ?? meaningfulHTML(item.announcement) ?? "",
        date: start,
        endDate: end,
        location: (item.address ?? "").trim(),
        organizer: "Спортивный клуб МГТУ им. Н.Э. Баумана",
        imageURL: images[0]?.url ?? null,
        category: "Спортивное",
        tags,
        link: SPORT_SITE,
        source: "sport",
        isAllDay: false,
      })
    );
  }
  return events;
}

// ── Курируемая подборка ──

type FeaturedItem = {
  id?: string;
  title?: string;
  start?: string;
  end?: string;
  location?: string;
  organizer?: string;
  image?: string;
  url?: string;
  tags?: string[];
  description?: string;
  allDay?: boolean;
  registration?: string;
  registrationDeadline?: string;
};

/**
 * Подборка из featured_events.json (копия файла из приложения).
 * В приложении remoteURL не задан, поэтому и здесь — только встроенный файл.
 */
export async function fetchFeaturedEvents(): Promise<IU3Event[]> {
  const now = Date.now();
  const events: IU3Event[] = [];
  for (const item of featuredJson as FeaturedItem[]) {
    const start = parseISO(item.start);
    if (!item.title || start === null) continue;
    const end = parseISO(item.end);
    if (endOfDay(end ?? start) < now) continue;
    events.push(
      makeEvent({
        title: item.title,
        description: item.description ?? "",
        date: start,
        endDate: end,
        location: item.location ?? "",
        organizer: item.organizer ?? "",
        imageURL: item.image ?? null,
        category: "Карьера",
        tags: item.tags ?? [],
        link: item.url ?? null,
        source: "featured",
        isAllDay: item.allDay ?? false,
        registrationURL: item.registration ?? null,
        registrationDeadline: parseISO(item.registrationDeadline),
      })
    );
  }
  return events;
}

// ── Анонсы из групп VK ──

export const VK_GROUPS: { domain: string; label: string }[] = [
  { domain: "studsovet_iu", label: "Студсовет ИУ" },
  { domain: "studsovet_bmstu", label: "Студсовет МГТУ" },
  { domain: "profkom_bmstu", label: "Профком" },
  { domain: "bmstu_career", label: "Центр карьеры" },
  { domain: "bmstu1830", label: "МГТУ им. Н.Э. Баумана" },
  { domain: "alumnibmstu", label: "Выпускники" },
  { domain: "ku_bmstu", label: "Кафедра Юмора" },
];

type VkSize = { url: string; width: number; height: number };
type VkWallPost = {
  id: number;
  owner_id: number;
  date: number;
  text?: string;
  is_pinned?: number;
  attachments?: { type: string; photo?: { sizes?: VkSize[] } }[];
  likes?: { count?: number };
  reposts?: { count?: number };
  views?: { count?: number };
};

/** Первое фото поста: наименьший размер шире minWidth, иначе самый крупный. */
function firstPhoto(post: VkWallPost, minWidth = 800): string | null {
  for (const a of post.attachments ?? []) {
    const sizes = a.photo?.sizes;
    if (!sizes?.length) continue;
    const fitting = sizes.filter((s) => s.width >= minWidth);
    const size = fitting.length
      ? fitting.reduce((x, y) => (y.width < x.width ? y : x))
      : sizes.reduce((x, y) => (y.width * y.height > x.width * x.height ? y : x));
    if (size?.url) return size.url;
  }
  return null;
}

/** Текст поста → простой HTML: экранирование, ссылки, переносы строк. */
function postHTML(text: string): string {
  return escapeHTML(text)
    .replace(/(https?:\/\/[^\s<]+[^\s<.,!?:;)»])/g, '<a href="$1">$1</a>')
    .replace(/\n/g, "<br>");
}

export class VkTokenError extends Error {}

export type VkResult = { events: IU3Event[]; failedGroups: Set<string>; seenPosts: Set<string> };

export async function fetchVkEvents(): Promise<VkResult> {
  const now = Date.now();
  const events: IU3Event[] = [];
  const failedGroups = new Set<string>();
  const seenPosts = new Set<string>();
  // Группы по очереди, как в приложении: так не упираемся в лимит запросов VK в секунду
  for (const group of VK_GROUPS) {
    let posts: VkWallPost[];
    try {
      const data = (await jsonp(
        `https://api.vk.com/method/wall.get?domain=${group.domain}&count=40` +
          `&access_token=${VK.token}&v=${VK.apiVersion}`
      )) as { response?: { items?: VkWallPost[] }; error?: { error_code?: number } };
      if (data.error?.error_code === 5) throw new VkTokenError("VK token revoked");
      if (data.error || !Array.isArray(data.response?.items)) throw new Error("VK API error");
      posts = data.response.items;
    } catch (e) {
      if (e instanceof VkTokenError) throw e;
      failedGroups.add(group.label);
      continue;
    }
    posts.sort((a, b) => (b.is_pinned ?? 0) - (a.is_pinned ?? 0) || b.date - a.date);
    for (const post of posts) {
      const postDate = post.date * 1000;
      if (now - postDate >= 45 * DAY_MS) continue;
      const link = `https://vk.com/wall${post.owner_id}_${post.id}`;
      seenPosts.add(link);
      const text = post.text ?? "";
      if (isForeignFaculty(text.slice(0, 300))) continue;
      const a = parseAnnouncement(text, postDate, now);
      if (!a) continue;
      events.push(
        makeEvent({
          title: a.title,
          description: postHTML(a.body),
          date: a.start,
          endDate: a.end,
          location: a.location,
          organizer: group.label,
          imageURL: firstPhoto(post),
          category: "Социальное",
          tags: [group.label],
          link,
          source: "vk",
          isAllDay: !a.hasTime,
          engagement: {
            likes: post.likes?.count ?? 0,
            reposts: post.reposts?.count ?? 0,
            views: post.views?.count ?? 0,
          },
        })
      );
    }
  }
  if (failedGroups.size === VK_GROUPS.length) throw new Error("VK: no group loaded");
  return { events, failedGroups, seenPosts };
}
