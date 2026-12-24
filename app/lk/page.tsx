import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";

export const metadata: Metadata = {
  title: "Личный кабинет",
  description:
    "Личный кабинет кафедры ИУ-3. Веб-версия в разработке — основные сервисы доступны в мобильном приложении, а расписание можно посмотреть в разделе событий.",
};

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-8">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01M12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);
const AndroidIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="size-8">
    <path d="M6 18c0 .55.45 1 1 1h1v3.5a1.5 1.5 0 0 0 3 0V19h2v3.5a1.5 1.5 0 0 0 3 0V19h1c.55 0 1-.45 1-1V8H6v10M3.5 8A1.5 1.5 0 0 0 2 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 3.5 8m17 0A1.5 1.5 0 0 0 19 9.5v7a1.5 1.5 0 0 0 3 0v-7A1.5 1.5 0 0 0 20.5 8m-4.97-5.84 1.3-1.3a.25.25 0 0 0-.35-.36l-1.48 1.48A5.9 5.9 0 0 0 12 1.5c-.99 0-1.92.24-2.75.66L7.77.68a.25.25 0 0 0-.35.36l1.3 1.3A5.98 5.98 0 0 0 6 7h12a5.98 5.98 0 0 0-2.44-4.84M10 5H9V4h1v1m5 0h-1V4h1v1z" />
  </svg>
);

const LESSONS = [
  { from: "09:30", to: "11:00", title: "Базы данных", room: "305 ГК", type: "Лабораторная", color: "#1ca14e" },
  { from: "11:30", to: "13:00", title: "Алгоритмы и структуры данных", room: "208 ГК", type: "Лекция", color: "#e0562a" },
  { from: "13:15", to: "14:00", title: "Компьютерные сети", room: "408 ГК", type: "Практика", color: "#2a63f6" },
  { from: "15:15", to: "17:00", title: "Проектная работа", room: "—", type: "Проект", color: "#f0c020" },
];

export default function LkPage() {
  return (
    <div className="bg-gray py-10 lg:py-16">
      <Container>
        {/* Hero — на мобильном телефон сверху, текст в серой карточке (как в макете) */}
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10">
          <img
            src="/images/events/lk-phone.webp"
            width={419}
            height={525}
            alt="Мобильное приложение ИУ-3"
            fetchPriority="high"
            className="pointer-events-none mx-auto w-[280px] select-none drop-shadow-[0_30px_60px_rgba(0,0,0,0.18)] lg:hidden"
          />
          <div>
            <div className="rounded-card bg-paper p-6 lg:bg-transparent lg:p-0">
              <h1 className="font-display text-[28px] leading-[1.08] sm:text-[42px] lg:text-[52px]">
                Мы работаем над веб-версией личного кабинета
              </h1>
              <p className="mt-5 max-w-[620px] text-[16px] leading-relaxed text-ink/55 lg:mt-6 lg:text-[18px]">
                Пока раздел находится в разработке, основные студенческие сервисы уже
                доступны в мобильном приложении ИУ-3.
              </p>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 sm:max-w-[640px] lg:mt-8">
              <a
                href="#"
                className="group flex h-[172px] flex-col justify-between rounded-card bg-ink p-7 text-paper transition-colors hover:bg-[#202026]"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-white/10">
                  <AppleIcon />
                </span>
                <span className="flex items-end justify-between">
                  <span className="text-[18px] font-bold">Скачать iOS</span>
                  <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </a>
              <a
                href="#"
                className="group flex h-[172px] flex-col justify-between rounded-card bg-primary p-7 text-white transition-colors hover:bg-primary-hover"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-white/15">
                  <AndroidIcon />
                </span>
                <span className="flex items-end justify-between">
                  <span className="text-[18px] font-bold">Скачать Android</span>
                  <ArrowUpRight className="size-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </a>
            </div>
          </div>
          <img
            src="/images/events/lk-phone.webp"
            width={419}
            height={525}
            alt="Мобильное приложение ИУ-3"
            fetchPriority="high"
            className="pointer-events-none mx-auto hidden w-[280px] select-none drop-shadow-[0_30px_60px_rgba(0,0,0,0.18)] lg:block lg:w-[380px]"
          />
        </div>

        {/* или */}
        <div className="my-14 text-center lg:my-20">
          <span className="font-display text-[36px] text-ink lg:text-[48px]">Или</span>
        </div>

        {/* Расписание в разделе событий */}
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
              Посмотреть расписание в разделе событий
            </h2>
            <Link
              href="/schedule"
              className="mt-8 inline-flex h-[56px] w-full items-center justify-center gap-2 rounded-[14px] bg-primary px-7 text-[15px] font-bold text-white transition-colors hover:bg-primary-hover sm:w-auto"
            >
              Смотреть расписание
              <ArrowUpRight className="size-5" />
            </Link>
          </div>

          {/* Превью расписания (min-w-0 — чтобы truncate работал внутри grid-ячейки) */}
          <div className="min-w-0 rounded-card bg-paper p-6 lg:p-7">
            <p className="text-[14px] font-medium text-ink/50">Расписание для ИУ-3 41Б</p>
            <div className="mt-4 flex flex-col gap-3">
              {LESSONS.map((l, i) => (
                <div key={i} className="flex items-center gap-4 rounded-2xl bg-white p-4">
                  <div className="flex shrink-0 flex-col text-[12px] font-medium text-ink/45">
                    <span>{l.from}</span>
                    <span>{l.to}</span>
                  </div>
                  <span className="h-9 w-1 shrink-0 rounded-full" style={{ backgroundColor: l.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-ink">{l.title}</p>
                    {l.room !== "—" && (
                      <span className="mt-1 inline-flex rounded-full bg-[#e4f7e9] px-2.5 py-0.5 text-[12px] font-medium text-[#1ca14e]">
                        {l.room}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-[12px] font-medium text-primary">
                    {l.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
