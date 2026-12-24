"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/*
  Пасхалка: 10 кликов по мыслителю в hero → оверлей «Разблокировано!»
  с конфетти и переход на страницу «Пока-визит».
  Серия сбрасывается, если между кликами прошло больше RESET_MS.
*/
const TARGET = 10;
const RESET_MS = 1500;
const WOBBLE_FROM = 5;
const REDIRECT_MS = 2800;
const REDIRECT_URL = "https://itbmstu.ru/poka-visit/";

const CONFETTI_COLORS = ["#2a63f6", "#0088ff", "#1a1a1f", "#fcfcfc", "#ffd23f", "#ff5c8a"];

type Piece = {
  left: number;
  delay: number;
  duration: number;
  drift: number;
  spin: number;
  size: number;
  color: string;
  round: boolean;
};

function makeConfetti(count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 1.8 + Math.random() * 1.4,
    drift: (Math.random() - 0.5) * 240,
    spin: (Math.random() - 0.5) * 1440,
    size: 6 + Math.random() * 8,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    round: Math.random() > 0.6,
  }));
}

export function ThinkerEasterEgg({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  const [bump, setBump] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [confetti, setConfetti] = useState<Piece[]>([]);
  const lastClick = useRef(0);

  useEffect(() => {
    if (!unlocked) return;
    const t = window.setTimeout(() => {
      window.location.href = REDIRECT_URL;
    }, REDIRECT_MS);
    return () => window.clearTimeout(t);
  }, [unlocked]);

  function handleClick() {
    if (unlocked) return;
    const now = Date.now();
    const next = now - lastClick.current > RESET_MS ? 1 : count + 1;
    lastClick.current = now;
    setCount(next);
    setBump((b) => b + 1);
    if (next >= TARGET) {
      setConfetti(makeConfetti(90));
      setUnlocked(true);
    }
  }

  return (
    <>
      {/* Обёртка ловит клики по картинке; кнопкой не делаем — это секрет,
          в навигацию с клавиатуры и скринридер он попадать не должен */}
      <div
        onClick={handleClick}
        className="absolute inset-0 cursor-pointer select-none"
        style={{ WebkitTapHighlightColor: "transparent" }}
      >
        {/* Покачивание включается с WOBBLE_FROM-го клика и с каждым тапом
            становится сильнее: амплитуда 1, 2, 3… передаётся в CSS через --egg-amp */}
        <div
          key={bump}
          className={count >= WOBBLE_FROM ? "egg-wobble size-full" : "size-full"}
          style={{ "--egg-amp": count - WOBBLE_FROM + 1 } as React.CSSProperties}
        >
          {children}
        </div>
      </div>

      {unlocked &&
        createPortal(
          <div
            role="alertdialog"
            aria-live="assertive"
            aria-label="Разблокировано! Переходим на секретную страницу"
            className="egg-overlay fixed inset-0 z-[1000] flex items-center justify-center overflow-hidden bg-ink/85 backdrop-blur-sm"
            onClick={() => (window.location.href = REDIRECT_URL)}
          >
            {confetti.map((p, i) => (
              <span
                key={i}
                className="egg-confetti absolute top-[-20px]"
                style={
                  {
                    left: `${p.left}%`,
                    width: p.size,
                    height: p.round ? p.size : p.size * 0.45,
                    background: p.color,
                    borderRadius: p.round ? "999px" : "2px",
                    animationDelay: `${p.delay}s`,
                    animationDuration: `${p.duration}s`,
                    "--drift": `${p.drift}px`,
                    "--spin": `${p.spin}deg`,
                  } as React.CSSProperties
                }
              />
            ))}

            <div className="egg-card relative mx-5 flex max-w-[520px] flex-col items-center gap-5 rounded-[34px] bg-paper px-8 py-10 text-center shadow-2xl">
              <span className="egg-lock flex size-[88px] items-center justify-center rounded-full bg-primary text-[44px] leading-none">
                🔓
              </span>
              <p className="text-[14px] font-bold uppercase tracking-[0.2em] text-primary">
                Достижение получено
              </p>
              <h2 className="font-display text-[28px] leading-[1.1] lg:text-[40px]">
                Разблокировано!
              </h2>
              <p className="text-[17px] leading-[1.3] text-ink/80">
                Ты&nbsp;достаточно подумал вместе с&nbsp;мыслителем. Добро пожаловать
                в&nbsp;секретный раздел&nbsp;ИУ3 🚀
              </p>
              <span className="egg-progress mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray">
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ animationDuration: `${REDIRECT_MS}ms` }}
                />
              </span>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
