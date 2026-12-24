"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Calendar, MapPin, RotateCw, Search, X } from "lucide-react";
import {
  CATEGORY_COLOR,
  CATEGORY_ORDER,
  SOURCE_LABEL,
  dateSubtitle,
  eventRange,
  matchesQuery,
  pageURL,
  type EventCategory,
  type EventSource,
  type IU3Event,
} from "@/lib/events/model";
import { isForApplicants } from "@/lib/events/ranking";
import { SOURCES, featuredEvents, nearestEvent, upcomingEvents } from "@/lib/events/store";
import { EventCover } from "./EventCover";
import { useEvents } from "./useEvents";

/**
 * «Показать»: «Все» — порядок экрана «Все события» приложения,
 * «Главное» — умный порядок с его главного экрана (EventRanking),
 * «Поступающим» — EventRanking.isForApplicants, дальше рубрики EventCategory.
 */
type View = "all" | "featured" | "applicants" | EventCategory;

const PAGE = 12;

export const eventHref = (e: IU3Event) => `/afisha?event=${encodeURIComponent(e.id)}`;

function Chip({
  active,
  onClick,
  children,
  count,
  color,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
  color?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-[50px] px-3.5 py-2.5 text-[16px] leading-[1.2] transition-colors lg:text-[18px] ${
        active ? "bg-primary text-paper" : "bg-gray text-ink hover:bg-[#ececec]"
      }`}
    >
      {color && <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: color }} />}
      {children}
      {count !== undefined && (
        <span className={`text-[14px] lg:text-[15px] ${active ? "text-paper/70" : "text-muted"}`}>{count}</span>
      )}
    </button>
  );
}

function EventCard({ event }: { event: IU3Event }) {
  const color = CATEGORY_COLOR[event.category];
  const external = pageURL(event);
  return (
    <article
      className="flex flex-col gap-4 rounded-[28px] p-5 shadow-[0_6px_20px_-8px_rgba(72,78,94,0.18)]"
      style={{ backgroundImage: `linear-gradient(-47deg, #fcfcfc 72%, ${color}33 98%)` }}
    >
      <Link href={eventHref(event)} className="relative block" tabIndex={-1} aria-hidden>
        <EventCover event={event} className="h-[210px] w-full rounded-[20px]" />
        <span
          className="absolute right-3 top-3 rounded-full px-4 py-1.5 text-[13px] font-medium text-white"
          style={{ backgroundColor: color }}
        >
          {event.category}
        </span>
      </Link>
      <div className="flex items-center gap-2 text-[14px] font-medium text-ink/45">
        <Calendar className="size-[18px] shrink-0" />
        {eventRange(event)}
      </div>
      <h3 className="font-display text-[18px] leading-snug text-ink">
        <Link href={eventHref(event)} className="hover:text-primary">
          {event.title}
        </Link>
      </h3>
      <div className="flex flex-wrap gap-2">
        {event.location && (
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-gray px-3 py-1 text-[13px] text-ink/75">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{event.location}</span>
          </span>
        )}
        <span className="rounded-full bg-gray px-3 py-1 text-[13px] text-ink/75">{event.organizer || SOURCE_LABEL[event.source]}</span>
      </div>
      <div className="mt-auto flex gap-2.5 pt-1">
        <Link
          href={eventHref(event)}
          className="flex flex-1 items-center justify-center rounded-[16px] bg-primary py-3 text-[14px] font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Подробнее
        </Link>
        {external && (
          <a
            href={event.registrationURL ?? external}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[16px] border border-[#0088ff]/30 px-5 py-3 text-[14px] font-medium text-primary transition-colors hover:bg-primary/5"
          >
            {event.registrationURL ? "Регистрация" : "Источник"}
            <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4 rounded-[28px] bg-paper p-5 shadow-[0_6px_20px_-8px_rgba(72,78,94,0.18)]">
      <div className="h-[210px] rounded-[20px] bg-[#e7e9ee]" />
      <div className="h-3.5 w-32 rounded bg-[#e7e9ee]" />
      <div className="h-5 w-4/5 rounded bg-[#e7e9ee]" />
      <div className="h-5 w-3/5 rounded bg-[#e7e9ee]" />
      <div className="mt-2 h-11 rounded-[16px] bg-[#e7e9ee]" />
    </div>
  );
}

/** Ближайшее событие — живой баннер вместо прежнего захардкоженного. */
function NearestBanner({ event }: { event: IU3Event }) {
  return (
    <Link
      href={eventHref(event)}
      className="group block rounded-[34px] px-[30px] pb-6 pt-5 transition-shadow hover:shadow-[0_12px_40px_-14px_rgba(26,26,31,0.25)]"
      style={{ backgroundImage: "radial-gradient(120% 150% at 20% 100%, #ffffff 0%, #d0eaff 100%)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex h-[43px] items-center rounded-[50px] bg-[rgba(246,246,246,0.14)] text-[18px] leading-[1.2] text-primary lg:text-[20px]">
          Ближайшее событие
        </span>
        <span className="font-display flex h-[43px] items-center rounded-[50px] bg-white px-3 text-[16px] leading-[1.3] text-primary lg:text-[20px]">
          {dateSubtitle(event)}
        </span>
      </div>
      <h3 className="font-display mt-5 max-w-[640px] text-[22px] leading-[1.3] text-ink group-hover:text-primary lg:text-[30px]">
        {event.title}
      </h3>
      <p className="mt-4 text-[17px] leading-[1.3] text-muted lg:text-[20px]">
        {eventRange(event, true)}
        {event.location ? ` · ${event.location}` : ""}
      </p>
    </Link>
  );
}

export function EventsExplorer() {
  const { events, loading, error, failed, reload } = useEvents();
  const [view, setView] = useState<View>("all");
  const [source, setSource] = useState<EventSource | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const upcoming = useMemo(() => upcomingEvents(events), [events]);
  const nearest = useMemo(() => nearestEvent(events), [events]);

  const categories = useMemo(
    () => CATEGORY_ORDER.map((c) => [c, upcoming.filter((e) => e.category === c).length] as const).filter(([, n]) => n > 0),
    [upcoming]
  );
  const sources = useMemo(
    () => SOURCES.map((s) => [s, upcoming.filter((e) => e.source === s).length] as const).filter(([, n]) => n > 0),
    [upcoming]
  );
  const applicants = useMemo(() => upcoming.filter(isForApplicants).length, [upcoming]);

  const list = useMemo(() => {
    const base = view === "featured" ? featuredEvents(events) : upcoming;
    return base.filter(
      (e) =>
        (view === "all" || view === "featured" ||
          (view === "applicants" ? isForApplicants(e) : e.category === view)) &&
        (source === null || e.source === source) &&
        matchesQuery(e, query.trim())
    );
  }, [events, upcoming, view, source, query]);

  const select = (fn: () => void) => {
    fn();
    setLimit(PAGE);
  };

  const firstLoad = loading && events.length === 0;
  const hasFilters = view !== "all" || source !== null || query.trim() !== "";

  return (
    // Макет 3073:42792: слева колонка фильтров 439px, справа 805px —
    // баннер ближайшего события и сетка карточек в две колонки. Зазор 36px.
    <div id="events" className="mt-9 grid scroll-mt-6 gap-9 lg:grid-cols-[439px_minmax(0,805px)]">
      {/* Фильтры — 3077:24994 */}
      <aside className="h-fit rounded-[34px] bg-paper px-5 pb-6 pt-5 shadow-[0_5px_10px_rgba(72,78,94,0.08)] sm:px-[30px] lg:sticky lg:top-6">
        <p className="font-display text-[18px] leading-[1.3] text-ink lg:text-[20px]">Фильтры афиши</p>
        <div className="relative mt-5">
          <Search className="absolute left-[18px] top-1/2 size-6 -translate-y-1/2 text-muted lg:left-5" strokeWidth={2} />
          <input
            type="search"
            value={query}
            onChange={(e) => select(() => setQuery(e.target.value))}
            placeholder="Поиск по событиям"
            aria-label="Поиск по событиям"
            className="h-[56px] w-full rounded-[18px] border border-[rgba(0,136,255,0.26)] bg-white pl-[60px] pr-12 text-[17px] leading-[1.2] text-ink outline-none placeholder:text-muted focus:border-[rgba(0,136,255,0.5)] lg:h-[63px] lg:pl-[68px] lg:text-[20px] [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => select(() => setQuery(""))}
              aria-label="Очистить запрос"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        <p className="mt-6 text-[14px] uppercase tracking-wide text-muted">Показать</p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Chip active={view === "all"} onClick={() => select(() => setView("all"))} count={firstLoad ? undefined : upcoming.length}>
            Все
          </Chip>
          <Chip active={view === "featured"} onClick={() => select(() => setView("featured"))}>
            Главное
          </Chip>
          {applicants > 0 && (
            <Chip active={view === "applicants"} onClick={() => select(() => setView("applicants"))} count={applicants}>
              Поступающим
            </Chip>
          )}
          {categories.map(([c, n]) => (
            <Chip key={c} active={view === c} onClick={() => select(() => setView(c))} count={n} color={CATEGORY_COLOR[c]}>
              {c}
            </Chip>
          ))}
        </div>

        {sources.length > 1 && (
          <>
            <p className="mt-6 text-[14px] uppercase tracking-wide text-muted">Источник</p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Chip active={source === null} onClick={() => select(() => setSource(null))}>
                Все источники
              </Chip>
              {sources.map(([s, n]) => (
                <Chip key={s} active={source === s} onClick={() => select(() => setSource(s))} count={n}>
                  {SOURCE_LABEL[s]}
                </Chip>
              ))}
            </div>
          </>
        )}

        <p className="mt-6 text-[14px] leading-snug text-muted">
          Афиша собирается автоматически из сайта bmstu.ru, спортклуба МГТУ и анонсов студенческих сообществ во ВКонтакте.
          {failed.length > 0 && !loading && (
            <> Сейчас не ответили: {failed.map((s) => SOURCE_LABEL[s]).join(", ")}.</>
          )}
        </p>
      </aside>

      <div className="min-w-0">
        {firstLoad ? (
          <div className="h-[190px] animate-pulse rounded-[34px] bg-[#e3eefb]" />
        ) : (
          nearest && <NearestBanner event={nearest} />
        )}

        {firstLoad ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error && events.length === 0 ? (
          <div className="mt-5 rounded-[28px] bg-paper px-6 py-12 text-center">
            <p className="font-display text-[20px] text-ink">Афиша не загрузилась</p>
            <p className="mx-auto mt-3 max-w-[420px] text-[15px] text-ink/50">
              Источники событий сейчас недоступны. Проверьте подключение и попробуйте ещё раз.
            </p>
            <button
              type="button"
              onClick={reload}
              className="mt-6 inline-flex items-center gap-2 rounded-[16px] bg-primary px-6 py-3 text-[15px] font-medium text-white hover:bg-primary-hover"
            >
              <RotateCw className="size-4" />
              Повторить
            </button>
          </div>
        ) : list.length === 0 ? (
          <div className="mt-5 rounded-[28px] bg-paper px-6 py-12 text-center">
            <p className="font-display text-[20px] text-ink">{hasFilters ? "Ничего не найдено" : "Нет мероприятий"}</p>
            <p className="mx-auto mt-3 max-w-[420px] text-[15px] text-ink/50">
              {hasFilters
                ? "Попробуйте другое слово — название, место или организатора, или сбросьте фильтры"
                : "На данный момент нет доступных мероприятий"}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => select(() => (setView("all"), setSource(null), setQuery("")))}
                className="mt-6 rounded-[16px] border border-[#0088ff]/30 px-6 py-3 text-[15px] font-medium text-primary hover:bg-primary/5"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {list.slice(0, limit).map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
            {list.length > limit && (
              <button
                type="button"
                onClick={() => setLimit((l) => l + PAGE)}
                className="mt-6 w-full rounded-[18px] bg-paper py-4 text-[16px] font-medium text-primary shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition-colors hover:bg-white"
              >
                Показать ещё ({list.length - limit})
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
