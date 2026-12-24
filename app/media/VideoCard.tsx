"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/**
 * Карточка репортажа: постер с кнопкой, по клику на месте постера
 * разворачивается плеер. Ролики лежат у нас в /public/media — они сняты
 * со страницы «СМИ о нас» сайта кафедры iu3.bmstu.ru.
 */
export function VideoCard({
  video,
  poster,
  date,
  source,
}: {
  video: string;
  poster: string;
  date: string;
  source: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="group flex flex-col rounded-card bg-white p-5 ring-1 ring-ink/5 transition-shadow hover:shadow-[0_18px_50px_-20px_rgba(26,26,31,0.3)]">
      <div className="relative aspect-[59/42] overflow-hidden rounded-[16px] bg-gray">
        {playing ? (
          <video
            src={video}
            poster={poster}
            controls
            autoPlay
            playsInline
            className="size-full bg-black object-contain"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Смотреть репортаж: ${source}, ${date}`}
            className="size-full"
          >
            <img
              src={poster}
              alt={`${source} — репортаж о кафедре ИУ-3`}
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-[88px] items-center justify-center rounded-full bg-white/85 shadow-lg backdrop-blur-sm transition-transform group-hover:scale-105">
                <Play className="size-9 translate-x-0.5 fill-primary text-primary" />
              </span>
            </span>
          </button>
        )}
      </div>
      <span className="mt-5 text-[16px] leading-[1.2] text-muted">{date}</span>
      <h2 className="font-display mt-2 text-[20px] leading-[1.3] text-ink lg:text-[22px]">
        {source}
      </h2>
    </div>
  );
}
