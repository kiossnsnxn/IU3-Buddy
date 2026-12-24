/**
 * Сборка афиши — порт EventsController.swift из приложения IU3:
 * параллельная загрузка источников, сохранение старых событий упавшего
 * источника, отсев нерелевантного, склейка дублей, порядок «Все события»
 * и «Главное».
 *
 * Кэш: sessionStorage на 5 минут (переходы по вкладкам не дёргают источники)
 * и localStorage с последней удачной афишей — как CacheService в приложении:
 * если источник не ответил, его события берутся оттуда, а при первом
 * открытии вкладки афиша показывается сразу, пока идёт обновление.
 */

import {
  fetchBmstuDetails,
  fetchBmstuEvents,
  fetchFeaturedEvents,
  fetchSportEvents,
  fetchVkEvents,
  type VkResult,
} from "./sources";
import { isOpenCall, isRelevant, rank } from "./ranking";
import {
  DAY_MS,
  finishDate,
  isOver,
  isSameDay,
  startsTodayOrLater,
  type EventDetails,
  type EventSource,
  type IU3Event,
} from "./model";

const SESSION_KEY = "iu3-events-v1";
const LAST_KEY = "iu3-events-last-v1";
const DETAILS_PREFIX = "iu3-event-details-v1-";
const TTL_MS = 5 * 60 * 1000;

export const SOURCES: EventSource[] = ["featured", "bmstu", "vk", "sport"];

export type LoadResult = {
  events: IU3Event[];
  /** Источники, которые не ответили в этот раз. */
  failed: EventSource[];
  /** Ни одного события и хотя бы один источник с ошибкой. */
  error: boolean;
};

type Stored = { ts: number; events: IU3Event[]; failed?: EventSource[] };

function read(storage: Storage | undefined, key: string): Stored | null {
  try {
    const raw = storage?.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored;
    return Array.isArray(parsed?.events) ? parsed : null;
  } catch {
    return null;
  }
}

function write(storage: Storage | undefined, key: string, value: Stored) {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // приватный режим или переполнение — работаем без кэша
  }
}

const session = () => (typeof window === "undefined" ? undefined : window.sessionStorage);
const local = () => (typeof window === "undefined" ? undefined : window.localStorage);

/** Свежая афиша из кэша вкладки (моложе 5 минут) или null. */
export function freshCachedEvents(): LoadResult | null {
  const s = read(session(), SESSION_KEY);
  if (!s || Date.now() - s.ts >= TTL_MS) return null;
  return { events: s.events, failed: s.failed ?? [], error: false };
}

/** Последняя удачная афиша (может быть устаревшей) — без прошедших событий. */
export function lastKnownEvents(): IU3Event[] {
  const s = read(local(), LAST_KEY);
  return (s?.events ?? []).filter((e) => !isOver(e) && isRelevant(e));
}

// ── Дубли ──

const STOP_TEXT = new Set([
  "баума", "студе", "котор", "будет", "может", "можно", "через", "также", "этого",
  "всего", "будут", "чтобы", "после", "когда", "время", "новых", "своих", "очень",
  "более", "больш", "ссылк", "подро", "регис", "https",
]);
const STOP_VENUE = new Set(["мгту", "баума", "москв", "онлай", "улица", "корпу", "строе", "здани", "этаж", "аудит"]);
const STOP_TITLE = new Set(["бауман", "баума", "мгту", "приг", "пригл", "откры", "регис", "студе"]);

function words(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function keySet(text: string, minLength: number, stop: Set<string>): Set<string> {
  const set = new Set<string>();
  for (const w of words(text)) {
    const chars = Array.from(w);
    if (chars.length < minLength) continue;
    const k = chars.slice(0, 5).join("");
    if (!stop.has(k)) set.add(k);
  }
  return set;
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, " ");
const textKeywords = (text: string) => keySet(stripTags(text), 5, STOP_TEXT);
const venueKeywords = (location: string) => keySet(location, 4, STOP_VENUE);
export const titleKeywords = (title: string) => keySet(title, 4, STOP_TITLE);

const intersect = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;
const HOURS_3 = 3 * 3_600_000;

function farApart(a: IU3Event, b: IU3Event) {
  return !a.isAllDay && !b.isAllDay && Math.abs(a.date - b.date) > HOURS_3;
}

function isSameVenueAndTime(a: IU3Event, b: IU3Event): boolean {
  if (!isSameDay(a.date, b.date) || farApart(a, b)) return false;
  const va = venueKeywords(a.location);
  const vb = venueKeywords(b.location);
  const shorter = Math.min(va.size, vb.size);
  return shorter >= 2 && intersect(va, vb) / shorter >= 0.6;
}

function isSameAnnouncement(a: IU3Event, b: IU3Event): boolean {
  if (!isSameDay(a.date, b.date) || farApart(a, b)) return false;
  const va = venueKeywords(a.location);
  const vb = venueKeywords(b.location);
  if (va.size && vb.size && intersect(va, vb) === 0) return false;
  const ta = textKeywords(a.description);
  const tb = textKeywords(b.description);
  const shorter = Math.min(ta.size, tb.size);
  if (shorter === 0) return false;
  const common = intersect(ta, tb);
  return common >= 12 && common / shorter >= 0.4;
}

function isTitleRetold(short: IU3Event, full: IU3Event): boolean {
  if (!isSameDay(short.date, full.date) || !isSameDay(finishDate(short), finishDate(full))) return false;
  if (farApart(short, full)) return false;
  const title = titleKeywords(short.title);
  if (title.size < 3) return false;
  const pool = new Set([...titleKeywords(full.title), ...titleKeywords(stripTags(full.description))]);
  return [...title].every((k) => pool.has(k));
}

export function isDuplicate(a: IU3Event, b: IU3Event): boolean {
  if (!(a.date <= finishDate(b) && b.date <= finishDate(a))) return false;
  if (
    a.organizer === b.organizer && a.date === b.date && a.endDate === b.endDate &&
    a.endDate !== null && a.endDate - a.date >= DAY_MS
  ) return true;
  if (a.source !== b.source && isSameVenueAndTime(a, b)) return true;
  if (isSameAnnouncement(a, b)) return true;
  if (isTitleRetold(a, b) || isTitleRetold(b, a)) return true;
  const ka = titleKeywords(a.title);
  const kb = titleKeywords(b.title);
  const shorter = Math.min(ka.size, kb.size);
  if (shorter === 0) return false;
  const common = intersect(ka, kb);
  if (shorter >= 3) return common / shorter >= 0.67;
  return common === shorter && (common >= 2 || a.organizer !== b.organizer);
}

function mergeEngagement(a: IU3Event["engagement"], b: IU3Event["engagement"]) {
  if (!a) return b;
  if (!b) return a;
  return { likes: Math.max(a.likes, b.likes), reposts: Math.max(a.reposts, b.reposts), views: Math.max(a.views, b.views) };
}

// ── Загрузка ──

type Outcome<T> = { ok: true; value: T } | { ok: false };
const settle = <T,>(p: Promise<T>): Promise<Outcome<T>> =>
  p.then((value) => ({ ok: true as const, value }), () => ({ ok: false as const }));

let inflight: Promise<LoadResult> | null = null;

async function performLoad(): Promise<LoadResult> {
  const previous = read(local(), LAST_KEY)?.events ?? [];
  const [featured, bmstu, vk, sport] = await Promise.all([
    settle(fetchFeaturedEvents()),
    settle(fetchBmstuEvents()),
    settle(fetchVkEvents()),
    settle(fetchSportEvents()),
  ]);
  const vkMeta: VkResult | null = vk.ok ? vk.value : null;
  const results: [EventSource, Outcome<IU3Event[]>][] = [
    ["featured", featured],
    ["bmstu", bmstu],
    ["vk", vk.ok ? { ok: true, value: vk.value.events } : { ok: false }],
    ["sport", sport],
  ];

  const now = Date.now();
  const merged: IU3Event[] = [];
  const failed: EventSource[] = [];
  for (const [source, result] of results) {
    let sourceEvents: IU3Event[];
    if (result.ok) {
      const fresh = result.value;
      const freshIDs = new Set(fresh.map((e) => e.id));
      // Из старой афиши оставляем то, что источник уже не отдаёт, но что ещё идёт сегодня,
      // а у VK — посты групп, которые не ответили или выпали из последних 40 записей
      sourceEvents = fresh.concat(
        previous.filter((old) => {
          if (old.source !== source || isOver(old, now) || freshIDs.has(old.id)) return false;
          if (source === "vk" && vkMeta) {
            if (vkMeta.failedGroups.has(old.organizer) || (old.link && !vkMeta.seenPosts.has(old.link))) return true;
          }
          const startedToday = old.date <= now && isSameDay(old.date, now);
          const finishedToday = finishDate(old) <= now;
          return startedToday || finishedToday;
        })
      );
    } else {
      failed.push(source);
      sourceEvents = previous.filter((e) => e.source === source && !isOver(e, now));
    }
    for (const event of sourceEvents) {
      if (!isRelevant(event)) continue;
      const index = merged.findIndex((e) => isDuplicate(e, event));
      if (index === -1) {
        merged.push(event);
        continue;
      }
      if (event.engagement) merged[index] = { ...merged[index], engagement: mergeEngagement(event.engagement, merged[index].engagement) };
      // Точное время важнее «весь день»: заменяем запись, сохраняя отклик
      if (merged[index].isAllDay && !event.isAllDay) {
        merged[index] = { ...event, engagement: mergeEngagement(event.engagement, merged[index].engagement) };
      }
    }
  }

  const events = merged.sort((a, b) => a.date - b.date);
  if (events.length === 0 && failed.length > 0) {
    return { events: previous.filter((e) => !isOver(e, now)), failed, error: true };
  }
  const stored: Stored = { ts: now, events, failed };
  write(session(), SESSION_KEY, stored);
  write(local(), LAST_KEY, stored);
  return { events, failed, error: false };
}

/** Афиша: из кэша вкладки, иначе загрузка всех источников. Параллельные вызовы ждут одну загрузку. */
export function loadEvents(force = false): Promise<LoadResult> {
  if (!force) {
    const cached = freshCachedEvents();
    if (cached) return Promise.resolve(cached);
  }
  if (!inflight) {
    inflight = performLoad().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

// ── Порядок ──

/**
 * «Все события»: сначала сегодняшние, затем идущие и скоро заканчивающиеся
 * (объявления о приёме заявок — после мероприятий), затем будущие по дате,
 * в конце — длинные (конкурсы, наборы).
 */
export function upcomingEvents(events: IU3Event[], now = Date.now()): IU3Event[] {
  const current = events.filter((e) => !isOver(e, now));
  const dated = current.filter((e) => startsTodayOrLater(e, now)).sort((a, b) => a.date - b.date);
  const running = current.filter((e) => !startsTodayOrLater(e, now)).sort((a, b) => finishDate(a) - finishDate(b));
  const soon = now + 7 * DAY_MS;
  const endingSoon = running
    .filter((e) => finishDate(e) <= soon)
    .sort((a, b) =>
      isOpenCall(a) === isOpenCall(b) ? finishDate(a) - finishDate(b) : isOpenCall(a) ? 1 : -1
    );
  const long = running.filter((e) => finishDate(e) > soon);
  let todayCount = 0;
  while (todayCount < dated.length && isSameDay(dated[todayCount].date, now)) todayCount++;
  return [...dated.slice(0, todayCount), ...endingSoon, ...dated.slice(todayCount), ...long];
}

/** «Главное» — умный порядок с главного экрана приложения (без растянутых больше чем на 45 дней). */
export function featuredEvents(events: IU3Event[], now = Date.now()): IU3Event[] {
  const list = upcomingEvents(events, now).filter((e) => finishDate(e) - e.date <= 45 * DAY_MS);
  return rank(list, now);
}

/** Ближайшее предстоящее событие (ещё не начавшееся). */
export function nearestEvent(events: IU3Event[], now = Date.now()): IU3Event | null {
  return (
    events
      .filter((e) => e.date > now && !isOver(e, now))
      .sort((a, b) => a.date - b.date)[0] ?? null
  );
}

// ── Карточка события ──

export function cachedDetails(slug: string): EventDetails | null {
  try {
    const raw = session()?.getItem(DETAILS_PREFIX + slug);
    return raw ? (JSON.parse(raw) as { details: EventDetails }).details : null;
  } catch {
    return null;
  }
}

export async function loadDetails(slug: string): Promise<{ details: EventDetails; event: IU3Event | null }> {
  const result = await fetchBmstuDetails(slug);
  try {
    session()?.setItem(DETAILS_PREFIX + slug, JSON.stringify(result));
  } catch {
    // без кэша
  }
  return result;
}
