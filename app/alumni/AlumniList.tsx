"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { ALUMNI, ALUMNI_TRACKS, type AlumniTrack } from "@/lib/pages";

/** Инициалы на месте фото, пока его нет в /public/images/alumni/. */
function Portrait({ name, photo }: { name: string; photo?: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-gradient-to-b from-[#2f57c4] to-[#16265e]">
      <span className="font-display absolute inset-0 flex items-center justify-center text-[34px] text-white/35">
        {initials}
      </span>
      {photo && (
        <span
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${photo})` }}
          aria-hidden
        />
      )}
    </div>
  );
}

/** Стальная лента «Гордость» — как на карточке выпускника в приложении. */
function ProudRibbon() {
  return (
    <span
      className="absolute bottom-2 left-0 py-1 pl-3 pr-5 text-[13px] font-bold text-ink"
      style={{
        background:
          "linear-gradient(90deg, #d8d8d8 0%, #bebebe 9%, #ccc 20%, #f5f5f5 40%, #e7e7e7 50%, #d3d3d3 57%, #bdbdbd 68%, #c6c6c6 76%, #e0e0e0 87%, #ececec 94%, #b0b0b0 100%)",
        clipPath: "polygon(0 0, 100% 0, 89% 50%, 100% 100%, 0 100%)",
      }}
    >
      Гордость
    </span>
  );
}

export function AlumniList() {
  const [track, setTrack] = useState<AlumniTrack | null>(null);
  const shown = track ? ALUMNI.filter((a) => a.track === track) : ALUMNI;

  return (
    <>
      {/* Фильтр по направлениям */}
      <div className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setTrack(null)}
          aria-pressed={track === null}
          className={`shrink-0 rounded-full border px-5 py-2.5 text-[15px] font-medium transition-colors ${
            track === null
              ? "border-ink bg-ink text-paper"
              : "border-ink/12 bg-white text-ink hover:border-ink/35"
          }`}
        >
          Все
        </button>
        {ALUMNI_TRACKS.map((t) => {
          const active = track === t;
          const count = ALUMNI.filter((a) => a.track === t).length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTrack(active ? null : t)}
              aria-pressed={active}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-[15px] font-medium transition-colors ${
                active
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/12 bg-white text-ink hover:border-ink/35"
              }`}
            >
              {t}
              <span className={`ml-2 text-[13px] ${active ? "text-paper/50" : "text-ink/35"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Карточки: подпись-направление, роль, компания и ФИО */}
      {/* На телефоне — по одной карточке в ряд, лист вниз. От sm — сетка. */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-5">
        {shown.map((a) => (
          <Link
            key={a.slug}
            href={`/alumni/${a.slug}`}
            className="group flex flex-col gap-4 rounded-card bg-ink p-4 text-paper transition-colors hover:bg-[#202028] lg:p-5"
          >
            <div className="relative">
              <Portrait name={a.name} photo={a.photo} />
              <ProudRibbon />
              {/* Год выпуска — как маркировка на плате */}
              {a.year && (
                <span className="absolute left-2 top-2 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[12px] font-medium text-light-blue backdrop-blur-sm">
                  {a.yearApprox ? `≈ ${a.year}` : a.year}
                </span>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-paper/35">
                {a.track}
              </span>
              <h3 className="font-display hyphens-auto break-words text-[16px] leading-snug lg:text-[18px]">
                {a.role}
              </h3>
              <p className="hyphens-auto break-words text-[14px] leading-snug text-paper/55">{a.company}</p>
              <p className="mt-auto flex items-end justify-between gap-2 pt-2 text-[14px] text-paper/80">
                <span className="hyphens-auto break-words">{a.name}</span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-light-blue transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </p>
            </div>
          </Link>
        ))}

        {/* Последняя карточка, как в приложении: рекомендовать выпускника */}
        {track === null && (
          <a
            href="#recommend"
            className="group flex min-h-[260px] flex-col items-center justify-center gap-4 rounded-card border border-dashed border-ink/20 bg-white p-6 text-center transition-colors hover:border-primary"
          >
            <span
              className="flex size-16 items-center justify-center rounded-full bg-primary text-[34px] font-light leading-none text-white transition-transform group-hover:scale-105"
              aria-hidden
            >
              +
            </span>
            <span className="text-[15px] font-medium text-ink">
              Рекомендовать
              <br />
              выпускника
            </span>
            <span className="max-w-[220px] text-[13px] leading-snug text-ink/45">
              Знаете выпускника ИУ3, которым стоит гордиться? Расскажите кафедре
            </span>
          </a>
        )}
      </div>

      {shown.length === 0 && (
        <p className="mt-10 rounded-card bg-paper p-10 text-center text-[15px] text-ink/45">
          В этом направлении пока никого нет. Выберите другое.
        </p>
      )}
    </>
  );
}
