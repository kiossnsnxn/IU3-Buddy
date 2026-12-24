import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { ScheduleBoard } from "./ScheduleBoard";

export const metadata: Metadata = {
  title: "Расписание занятий",
  description:
    "Расписание занятий кафедры ИУ-3: выберите учебную группу и посмотрите пары по дням недели.",
};

export default function SchedulePage() {
  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Hero — тёмная скруглённая карточка, как в макете */}
      <Container className="pt-8 lg:pt-10">
        {/* На мобильном — кнопка «назад», на десктопе — чип раздела (как в макете) */}
        <div className="lg:hidden">
          <BackLink label="назад" />
        </div>
        {/* Чип раздела — макет: белая пилюля, синий текст 20px, без тени */}
        <span className="hidden items-center rounded-[50px] bg-white px-5 py-3 text-[17px] leading-[1.2] text-primary lg:text-[20px] lg:inline-flex">
          Расписание
        </span>
        {/* Макет 3095:27883: база #1a1a1f и слабое синее свечение справа
            за 3D-календарём (в замере всего +10 по синему каналу). */}
        <section
          className="mt-16 rounded-[34px] p-7 text-paper lg:mt-6 lg:p-12"
          style={{
            background:
              "radial-gradient(55% 85% at 76% 52%, rgba(42,99,246,0.10) 0%, rgba(42,99,246,0) 72%), #1a1a1f",
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <img
              src="/images/events/schedule-hero.webp"
              width={760}
              height={760}
              alt=""
              aria-hidden
              fetchPriority="high"
              className="pointer-events-none -mt-20 mb-2 w-[280px] select-none self-center lg:hidden"
            />
            <div>
              <h1 className="font-display text-[30px] leading-[1.08] sm:text-[44px] lg:text-[54px]">
                Расписание занятий ИУ-3
              </h1>
              <p className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-paper/60 lg:text-[18px]">
                Открытое расписание кафедры: выберите учебную группу и посмотрите пары
                по дням недели.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href="#board"
                  className="inline-flex h-[64px] w-full items-center justify-center gap-2 rounded-[16px] bg-primary sm:w-auto px-7 text-[15px] font-bold text-white transition-colors hover:bg-primary-hover"
                >
                  Выбрать группу
                  <ArrowDownRight className="size-5" strokeWidth={2.5} />
                </a>
                <Link
                  href="/afisha"
                  className="inline-flex h-[64px] w-full items-center justify-center gap-2 rounded-[16px] bg-white sm:w-auto px-7 text-[15px] font-bold text-ink transition-colors hover:bg-white/90"
                >
                  Открыть Афишу
                  <ArrowDownRight className="size-5" strokeWidth={2.5} />
                </Link>
              </div>
            </div>
            <img
              src="/images/events/schedule-hero.webp"
              width={760}
              height={760}
              alt=""
              aria-hidden
              fetchPriority="high"
              className="pointer-events-none mx-auto hidden w-[300px] select-none lg:mx-0 lg:ml-auto lg:block lg:w-[400px]"
            />
          </div>
        </section>
      </Container>

      <Container className="pt-8">
        {/* Табы Афиша / Расписание */}
        <div className="flex gap-3 rounded-[22px] bg-paper p-2.5 shadow-[0_5px_10px_rgba(72,78,94,0.08)]">
          <Link
            href="/afisha"
            className="font-display flex flex-1 items-center rounded-[18px] bg-paper px-4 pb-5 pt-4 text-[16px] leading-none lg:px-[30px] lg:pb-6 lg:pt-5 lg:text-[20px] text-ink transition-colors hover:bg-gray"
          >
            Афиша
          </Link>
          <span className="font-display flex flex-1 items-center rounded-[18px] bg-primary px-4 pb-5 pt-4 text-[16px] leading-none lg:px-[30px] lg:pb-6 lg:pt-5 lg:text-[20px] text-paper">
            Расписание
          </span>
        </div>

        <div id="board" className="mt-12 grid gap-6 lg:grid-cols-2 lg:items-start">
          <h2 className="font-display text-[26px] leading-[1.3] lg:text-[34px]">
            Выберите группу и день недели
          </h2>
          <p className="text-[17px] leading-[1.2] text-muted lg:text-[20px]">
            В расписании показаны только группы кафедры ИУ-3. Пользователь может быстро
            переключать неделю и смотреть занятия по дням. Пары взяты из ЛКС МГТУ, лабораторные работы — из расписания стенда кафедры
          </p>
        </div>

        <ScheduleBoard />
      </Container>
    </div>
  );
}
