"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Calendar, Check, MapPin, RotateCw, Share2, Users, Wifi } from "lucide-react";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import {
  CATEGORY_COLOR,
  SOURCE_LABEL,
  dateSubtitle,
  eventRange,
  eventStatus,
  formatRange,
  type EventDetails,
  type IU3Event,
} from "@/lib/events/model";
import { cachedDetails, loadDetails } from "@/lib/events/store";
import { sanitizeHTML } from "@/lib/events/sanitize";
import { EventCover } from "./EventCover";
import { useEvents } from "./useEvents";

/** Ссылка на страницу-источник — как sourceLink в EventDetailView. */
function sourceLink(e: IU3Event): { title: string; url: string } | null {
  if (e.source === "bmstu" && e.slug) return { title: "На bmstu.ru", url: `https://bmstu.ru/events/${e.slug}` };
  if (!e.link) return null;
  switch (e.source) {
    case "featured":
      return { title: "Сайт события", url: e.link };
    case "vk":
      return { title: "Пост ВКонтакте", url: e.link };
    case "sport":
      return { title: "Сайт спортклуба", url: e.link };
    default:
      return null;
  }
}

function mapURL(location: string): string {
  const query = /москв/i.test(location) ? location : `${location}, Москва`;
  return `https://yandex.ru/maps/?text=${encodeURIComponent(query)}`;
}

function Prose({ html }: { html: string }) {
  const safe = useMemo(() => sanitizeHTML(html), [html]);
  if (!safe) return null;
  return (
    <div
      className="text-[17px] leading-relaxed text-ink/85 [&_a]:break-words [&_a]:text-primary [&_a]:underline-offset-2 hover:[&_a]:underline [&_h2]:font-display [&_h2]:mt-6 [&_h2]:text-[20px] [&_h3]:mt-5 [&_h3]:font-semibold [&_li]:mt-1.5 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 first:[&_p]:mt-0 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}

function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // пользователь закрыл окно «Поделиться» — ничего не делаем
    }
  };
  return (
    <button
      type="button"
      onClick={share}
      className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-[14px] bg-paper text-[15px] font-semibold text-primary shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition-colors hover:bg-white"
    >
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? "Ссылка скопирована" : "Поделиться"}
    </button>
  );
}

export function EventDetail({ id }: { id: string }) {
  const { events, loading } = useEvents();
  const fromList = events.find((e) => e.id === id) ?? null;

  // Событие по ссылке может уже выпасть из афиши — тогда пробуем карточку bmstu.ru по slug
  const [fetched, setFetched] = useState<{ id: string; event: IU3Event | null; details: EventDetails | null } | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const event = fromList ?? (fetched?.id === id ? fetched.event : null);
  const slug = fromList ? fromList.slug : id;
  const needsDetails = !!slug && (fromList ? fromList.source === "bmstu" : !loading);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!needsDetails || !slug) return;
    let alive = true;
    const cached = cachedDetails(slug);
    Promise.resolve()
      .then(() => {
        if (alive && cached) setFetched((f) => ({ id, event: f?.id === id ? f.event : null, details: cached }));
        return loadDetails(slug);
      })
      .then((r) => {
        if (alive) setFetched({ id, event: r.event, details: r.details });
      })
      .catch(() => {
        if (alive) setFailedId(id + ":" + retry);
      });
    return () => {
      alive = false;
    };
  }, [needsDetails, slug, id, retry]);

  const details = fetched?.id === id ? fetched.details : null;
  const detailsFailed = failedId === id + ":" + retry && !details;
  const detailsLoading = needsDetails && !details && !detailsFailed;

  // Ещё ищем событие: афиша грузится или идёт запрос карточки по slug
  if (!event && (loading || detailsLoading)) {
    return (
      <div className="bg-gray py-10 lg:py-14">
        <Container>
          <BackLink href="/afisha" label="к афише" />
          <div className="mt-8 grid animate-pulse gap-9 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-5">
              <div className="aspect-[16/10] rounded-[28px] bg-[#e7e9ee]" />
              <div className="h-8 w-3/4 rounded bg-[#e7e9ee]" />
              <div className="h-4 w-full rounded bg-[#e7e9ee]" />
              <div className="h-4 w-5/6 rounded bg-[#e7e9ee]" />
            </div>
            <div className="h-[220px] rounded-[28px] bg-[#e7e9ee]" />
          </div>
        </Container>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="bg-gray py-10 lg:py-14">
        <Container>
          <BackLink href="/afisha" label="к афише" />
          <div className="mt-8 rounded-[28px] bg-paper px-6 py-12 text-center">
            <p className="font-display text-[22px] text-ink">Событие не найдено</p>
            <p className="mx-auto mt-3 max-w-[460px] text-[15px] text-ink/50">
              Возможно, оно уже прошло или организаторы убрали его из афиши.
            </p>
            <Link
              href="/afisha"
              className="mt-6 inline-flex rounded-[16px] bg-primary px-6 py-3 text-[15px] font-medium text-white hover:bg-primary-hover"
            >
              Все события
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  const status = eventStatus(event);
  const deadlinePassed = event.registrationDeadline !== null && event.registrationDeadline < Date.now();
  const registrationURL =
    status === "finished" || deadlinePassed ? null : (details?.registrationURL ?? event.registrationURL);
  const source = sourceLink(event);
  const online = event.location === "Онлайн";
  const color = CATEGORY_COLOR[event.category];

  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>
        <BackLink href="/afisha" label="к афише" />

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-9">
          <article className="min-w-0">
            <EventCover
              event={event}
              src={details?.imageURL ?? event.imageURL}
              className="aspect-[16/10] w-full rounded-[28px]"
            />
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full px-4 py-1.5 text-[13px] font-medium text-white" style={{ backgroundColor: color }}>
                {event.category}
              </span>
              {event.tags
                .filter((t) => t !== event.organizer)
                .map((t) => (
                  <span key={t} className="rounded-full bg-paper px-3 py-1.5 text-[13px] text-ink/70">
                    {t}
                  </span>
                ))}
            </div>
            <h1 className="font-display mt-5 text-[26px] leading-[1.2] text-ink lg:text-[36px]">{event.title}</h1>

            <div className="mt-6">
              {details?.contentHTML ? (
                <Prose html={details.contentHTML} />
              ) : detailsFailed ? (
                <div className="rounded-[20px] bg-paper px-5 py-6">
                  <p className="text-[15px] text-ink/60">
                    Описание не загрузилось. Пока интернет вспоминает — учим тост.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetry((r) => r + 1)}
                    className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-primary hover:underline"
                  >
                    <RotateCw className="size-4" />
                    Повторить
                  </button>
                </div>
              ) : detailsLoading ? (
                <div className="animate-pulse space-y-3" aria-label="Загрузка описания">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-3.5 rounded bg-[#e3e5ea] ${i === 4 ? "w-[180px]" : "w-full"}`} />
                  ))}
                </div>
              ) : event.description ? (
                <Prose html={event.description} />
              ) : null}
            </div>
          </article>

          <aside className="flex flex-col gap-3 lg:sticky lg:top-6">
            <div className="rounded-[28px] bg-paper p-2 shadow-[0_5px_10px_rgba(72,78,94,0.08)]">
              <div className="flex gap-3 p-3">
                <Calendar className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-[16px] font-medium leading-snug text-ink">{eventRange(event, true)}</p>
                  <p className="mt-1 text-[14px] text-ink/50">{dateSubtitle(event)}</p>
                </div>
              </div>
              {event.location && (
                <>
                  <div className="ml-11 h-px bg-gray" />
                  {online ? (
                    <div className="flex gap-3 p-3">
                      <Wifi className="mt-0.5 size-5 shrink-0 text-primary" />
                      <p className="text-[16px] font-medium leading-snug text-ink">Онлайн</p>
                    </div>
                  ) : (
                    <a
                      href={mapURL(event.location)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex gap-3 rounded-[20px] p-3 transition-colors hover:bg-gray"
                    >
                      <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="text-[16px] font-medium leading-snug text-ink">{event.location}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[14px] text-primary">
                          Открыть на карте <ArrowUpRight className="size-3.5" />
                        </p>
                      </div>
                    </a>
                  )}
                </>
              )}
              {event.organizer && (
                <>
                  <div className="ml-11 h-px bg-gray" />
                  <div className="flex gap-3 p-3">
                    <Users className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-[16px] font-medium leading-snug text-ink">{event.organizer}</p>
                      <p className="mt-1 text-[14px] text-ink/50">Источник: {SOURCE_LABEL[event.source]}</p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {registrationURL && (
              <div>
                <a
                  href={registrationURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[52px] items-center justify-center rounded-[14px] bg-primary text-[15px] font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  {details?.registrationTitle || "Зарегистрироваться"}
                </a>
                {event.registrationDeadline !== null && (
                  <p className="mt-2 text-center text-[13px] text-ink/50">
                    Регистрация до {formatRange(event.registrationDeadline, null)}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-3">
              {source && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[52px] flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-paper px-3 text-center text-[15px] font-semibold text-primary shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition-colors hover:bg-white"
                >
                  {source.title}
                  <ArrowUpRight className="size-4 shrink-0" />
                </a>
              )}
              <ShareButton title={event.title} />
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
