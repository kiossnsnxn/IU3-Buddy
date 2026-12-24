"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { NeuroShot } from "@/lib/neuroquest";

/** Пауза между автоматическими перелистываниями */
const AUTOPLAY_MS = 5000;

/**
 * Карусель комиксов: активный кадр в центре, соседние выглядывают по бокам
 * уменьшенными и размытыми. Листается стрелками, клавишами, свайпом и сама
 * по таймеру. Клик по центральному кадру открывает его во весь экран с зумом.
 */
export function NeuroGallery({ shots }: { shots: NeuroShot[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (d: number) => setIndex((i) => (i + d + shots.length) % shots.length),
    [shots.length]
  );

  // автолистание; на паузе и при открытом полноэкранном просмотре стоит
  useEffect(() => {
    if (!playing || full) return;
    const id = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [playing, full, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") {
        setFull(false);
        setZoom(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // пока открыт полноэкранный просмотр — фон не прокручивается
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [full]);

  const shot = shots[index];

  return (
    <>
      <div
        className="mt-9"
        onMouseEnter={() => setPlaying(false)}
        onMouseLeave={() => setPlaying(true)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {/* Сцена: активный кадр по центру, соседние — уменьшенными по краям */}
        <div className="relative h-[300px] overflow-hidden sm:h-[440px] lg:h-[620px]">
          {shots.map((s, i) => {
            // сдвиг относительно активного кадра с учётом закольцованности
            let d = i - index;
            if (d > shots.length / 2) d -= shots.length;
            if (d < -shots.length / 2) d += shots.length;
            if (Math.abs(d) > 2) return null;
            const active = d === 0;
            return (
              <button
                key={s.file}
                type="button"
                tabIndex={active ? 0 : -1}
                onClick={() => (active ? setFull(true) : setIndex(i))}
                style={{
                  transform: `translate(-50%, -50%) translateX(${d * 58}%) scale(${
                    active ? 1 : 0.78 - (Math.abs(d) - 1) * 0.08
                  })`,
                  opacity: active ? 1 : 0.45 - (Math.abs(d) - 1) * 0.2,
                  zIndex: 10 - Math.abs(d),
                }}
                className={`absolute left-1/2 top-1/2 h-full transition-all duration-500 ease-out ${
                  active ? "cursor-zoom-in" : "cursor-pointer"
                }`}
              >
                <img
                  src={`/images/neuroquest/${s.file}.webp`}
                  alt={`Комикс нейро-квеста, ${s.caption}`}
                  loading={Math.abs(d) <= 1 ? "eager" : "lazy"}
                  className={`h-full w-auto max-w-none rounded-card object-contain shadow-[0_30px_70px_-25px_rgba(26,26,31,0.55)] ${
                    active ? "" : "blur-[1px]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Панель управления */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Предыдущий комикс"
            className="flex size-12 items-center justify-center rounded-full bg-paper text-ink shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition hover:-translate-y-0.5"
          >
            <ChevronLeft className="size-6" />
          </button>

          <div className="min-w-[220px] text-center">
            <p className="font-display text-[17px] leading-[1.3] text-ink lg:text-[20px]">
              {shot.caption}
            </p>
            <p className="mt-1 text-[16px] leading-[1.2] text-muted">
              {index + 1} из {shots.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Следующий комикс"
            className="flex size-12 items-center justify-center rounded-full bg-paper text-ink shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition hover:-translate-y-0.5"
          >
            <ChevronRight className="size-6" />
          </button>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Остановить показ" : "Запустить показ"}
            className="flex size-12 items-center justify-center rounded-full bg-paper text-primary shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition hover:-translate-y-0.5"
          >
            {playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
          </button>
        </div>

        {/* Полоса кадров */}
        <div className="mx-auto mt-6 flex max-w-[720px] flex-wrap justify-center gap-1.5">
          {shots.map((s, i) => (
            <button
              key={s.file}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Кадр ${i + 1}: ${s.caption}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-8 bg-primary" : "w-4 bg-ink/15 hover:bg-ink/30"
              }`}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-[16px] leading-[1.2] text-muted">
          Клик по комиксу — открыть во весь экран, стрелки на клавиатуре — листать
        </p>
      </div>

      {full && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-ink/92 p-4 backdrop-blur-sm lg:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Комикс нейро-квеста, ${shot.caption}`}
          onClick={() => {
            setFull(false);
            setZoom(false);
          }}
        >
          <div className="flex items-center justify-between gap-4 text-paper">
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-[17px] leading-[1.3] lg:text-[20px]">
                {shot.caption}
              </span>
              <span className="text-[15px] leading-[1.2] text-muted">
                {zoom ? "клик по комиксу — вписать в экран" : "клик по комиксу — увеличить"}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setFull(false);
                setZoom(false);
              }}
              aria-label="Закрыть"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[rgba(246,246,246,0.14)] transition-colors hover:bg-[rgba(246,246,246,0.26)]"
            >
              <X className="size-5" />
            </button>
          </div>

          <div
            className={`flex min-h-0 flex-1 justify-center gap-3 pt-4 ${
              zoom ? "items-start overflow-auto" : "items-center"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setZoom(false);
                go(-1);
              }}
              aria-label="Предыдущий комикс"
              className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(246,246,246,0.14)] text-paper transition-colors hover:bg-[rgba(246,246,246,0.26)] sm:flex"
            >
              <ChevronLeft className="size-6" />
            </button>
            <img
              src={`/images/neuroquest/${shot.file}.webp`}
              alt={`Комикс нейро-квеста, ${shot.caption}`}
              onClick={() => setZoom((z) => !z)}
              className={
                zoom
                  ? "w-[1553px] max-w-none cursor-zoom-out rounded-card"
                  : "max-h-full min-h-0 w-auto max-w-full cursor-zoom-in rounded-card object-contain"
              }
            />
            <button
              type="button"
              onClick={() => {
                setZoom(false);
                go(1);
              }}
              aria-label="Следующий комикс"
              className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-[rgba(246,246,246,0.14)] text-paper transition-colors hover:bg-[rgba(246,246,246,0.26)] sm:flex"
            >
              <ChevronRight className="size-6" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
