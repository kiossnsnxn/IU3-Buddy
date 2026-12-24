import type { Metadata } from "next";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/ui/Button";
import { PRIEM_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Магистратура GameDev",
  description:
    "Инженерная магистратура «Технологии разработки компьютерных игр» на кафедре ИУ-3 МГТУ им. Н.Э. Баумана: движки, мультиплеер, AI/CV, мобильная разработка.",
};

const STATS = [
  { label: "Срок обучения", value: "2 года", card: "white" },
  { label: "Форма", value: "Очная", card: "plain" },
  { label: "Бюджетных мест", value: "24", card: "white" },
  { label: "Минимальный балл", value: "27", card: "blue" },
];

const PILLARS = [
  { code: "engine.init()", text: "Архитектура игровых движков, системная логика и оптимизация." },
  { code: "network.sync()", text: "Сетевые сервисы, мультиплеер, распределённые системы и облака." },
  { code: "ai.spawn()", text: "Нейронные сети, компьютерное зрение и поведение игровых агентов." },
  { code: "player.test()", text: "UX, юзабилити, тестирование и оценка пользовательского опыта." },
];

const JOURNEY = [
  { level: "Level 1", title: "Вход в разработку", text: "Геймдизайн, юзабилити, программная база и первые инженерные дисциплины." },
  { level: "Level 2", title: "Движки и графика", text: "Архитектура движков, обработка изображений, мультимедиа и нарратив." },
  { level: "Level 3", title: "Сети и платформы", text: "Мобильные игры, облачные сервисы, распределённые системы и multiplayer-логика." },
  { level: "Final Boss", title: "Проект и ВКР", text: "Собираешь инженерный проект, который можно положить в портфолио.", boss: true },
];

const ROLES = [
  { name: "Gameplay Developer" },
  { name: "Unity Developer" },
  { name: "Technical Game Designer" },
  { name: "Unreal Developer", blue: true },
  { name: "Game Engine Developer", blue: true },
  { name: "Mobile Game Developer" },
  { name: "Backend Developer" },
  { name: "ML / AI Engineer" },
  { name: "Computer Vision Specialist", blue: true },
  { name: "Network Developer" },
];

const ADMISSION = [
  { label: "Направление", value: "09.04.02" },
  { label: "Экзамен", value: "Специальность" },
  { label: "Стоимость обучения", value: "489 тыс. ₽", accent: true },
];

/** Размытое синее свечение для тёмных секций. */
function Glow({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full bg-primary/30 blur-[90px] ${className}`}
      aria-hidden
    />
  );
}

export default function GameDevPage() {
  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>
        <BackLink label="назад" />

        {/* Hero — синяя карточка; на мобильном 3D-иллюстрация выступает над ней */}
        <div className="relative mt-24 overflow-visible rounded-card bg-primary p-7 text-white lg:mt-6 lg:overflow-hidden lg:p-14">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <img
              src="/images/gamedev/hero.webp"
              width={900}
              height={841}
              alt="3D-иллюстрация: ноутбук и геймпад"
              fetchPriority="high"
              className="pointer-events-none -mt-28 mb-2 w-full max-w-[330px] self-center object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.35)] lg:hidden"
            />
            <div className="flex flex-col gap-6">
              <h1 className="font-display text-[30px] leading-[1.05] sm:text-[46px] lg:text-[58px]">
                Магистратура GameDev на кафедре ИУ-3
              </h1>
              <p className="max-w-[520px] text-[16px] leading-relaxed text-white/80 lg:text-[18px]">
                Инженерная магистратура для тех, кто хочет создавать игровые механики,
                движки, сетевые сервисы, мобильные игры и интерактивные цифровые продукты.
              </p>
              <Button
                href={PRIEM_URL}
                variant="light"
                className="w-full lg:w-auto lg:self-start"
                external
              >
                Подать документы
              </Button>
            </div>
            <div className="relative hidden items-center justify-center lg:flex">
              <img
                src="/images/gamedev/hero.webp"
                width={900}
                height={841}
                alt=""
                aria-hidden
                className="w-[100%] object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.35)]"
              />
            </div>
          </div>
        </div>

        {/* Статистика — на мобильном 2 колонки, «Профиль» на всю ширину (как в макете) */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:gap-5">
          {/* Профиль — тёмная карточка */}
          <div className="col-span-2 flex flex-col gap-6 rounded-card bg-ink p-6 text-paper lg:col-span-1 lg:p-7 lg:min-h-[200px]">
            <span className="text-[14px] text-paper/45">Профиль</span>
            <span className="mt-auto font-display text-[20px] leading-snug lg:text-[22px]">
              Технологии разработки компьютерных игр
            </span>
          </div>
          {STATS.map((s) => (
            <div
              key={s.label}
              className={`flex min-h-[150px] flex-col gap-6 rounded-card p-6 lg:min-h-[200px] lg:p-7 ${
                s.card === "blue"
                  ? "bg-primary text-white"
                  : "border border-[#cfdfff] bg-white"
              }`}
            >
              <span className={`text-[14px] ${s.card === "blue" ? "text-white/70" : "text-ink/45"}`}>
                {s.label}
              </span>
              <span
                className={`mt-auto font-display text-[34px] leading-none lg:text-[40px] ${
                  s.card === "blue"
                    ? "text-white"
                    : s.value === "24"
                      ? "text-primary"
                      : "text-ink"
                }`}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>

      </Container>

      {/* Не просто играть — тёмная секция во всю ширину */}
      <section className="relative mt-16 overflow-hidden bg-ink py-12 text-paper lg:py-16">
        <Container>
          <Glow className="right-1/3 top-10 size-[480px]" />
          <Glow className="-left-16 bottom-0 size-[360px]" />
          <div className="relative">
            <span className="text-[14px] uppercase tracking-wide text-primary">
              GameDev Engineering Program
            </span>
            <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
              <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
                Не просто играть, а создавать игровые миры изнутри
              </h2>
              <p className="text-[15px] leading-relaxed text-paper/55 lg:pt-2">
                На ИУ-3 GameDev изучают как инженерную систему: код, движки, архитектура,
                сетевые сервисы, ИИ, графика, UX и техническая оптимизация. Это программа
                не про «придумать игру на салфетке», а про собрать продукт, который реально
                работает.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((p, i) => (
                <div key={p.code} className="flex flex-col gap-6 rounded-card bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 ring-1 ring-white/10 lg:min-h-[300px] lg:gap-12">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-primary font-display text-[20px] text-white">
                    {i + 1}
                  </span>
                  <div className="mt-auto">
                    <h3 className="font-display font-mono text-[17px] text-white">{p.code}</h3>
                    <p className="mt-3 text-[14px] leading-snug text-paper/55">{p.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        {/* Что внутри программы — bento */}
        <section className="mt-16">
          <div className="grid gap-5 lg:grid-cols-[340px_1fr_1fr] lg:items-stretch">
            <div className="flex items-start rounded-card bg-white p-7 lg:h-fit">
              <h2 className="font-display text-[28px] leading-tight lg:text-[34px]">
                Что внутри программы
              </h2>
            </div>

            {/* Колонка 2: Game Engine (3D) + Online */}
            <div className="flex flex-col gap-5">
              <div className="relative flex flex-1 flex-col overflow-hidden rounded-card bg-ink p-7 text-paper">
                <Glow className="-right-10 top-4 size-[260px]" />
                <div className="relative">
                  <h3 className="font-display text-[24px]">Game Engine</h3>
                  <p className="mt-3 max-w-[230px] text-[14px] leading-snug text-paper/55">
                    Архитектуры игровых движков, оптимизация, системная инженерия
                  </p>
                </div>
                <img
                  src="/images/gamedev/engine.webp"
                  alt=""
                  loading="lazy"
                  className="relative mx-auto mt-4 w-[180px] object-contain"
                />
              </div>
              <div className="rounded-card border border-ink/10 bg-white p-7">
                <h3 className="font-display text-[24px] text-ink">Online</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Распределённые системы, облачные сервисы и сетевые технологии.
                </p>
              </div>
            </div>

            {/* Колонка 3: Gameplay + AI/CV + Mobile
                (на мобильном Mobile поднимается на 3-е место — как в макете) */}
            <div className="flex flex-col gap-5">
              <div className="rounded-card border border-ink/10 bg-white p-7 max-lg:order-2">
                <h3 className="font-display text-[24px] text-ink">Gameplay</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Игровые механики, геймдизайн, нарратив и логика взаимодействия.
                </p>
              </div>
              <div className="flex flex-1 flex-col rounded-card bg-primary p-7 text-white max-lg:order-3">
                <h3 className="font-display text-[24px]">AI / CV</h3>
                <p className="mt-3 text-[14px] leading-snug text-white/80">
                  Нейронные сети, компьютерное зрение, цифровая обработка изображений.
                </p>
              </div>
              <div className="rounded-card bg-ink p-7 text-paper max-lg:order-1">
                <h3 className="font-display text-[24px]">Mobile</h3>
                <p className="mt-3 text-[14px] leading-snug text-paper/55">
                  Разработка мобильных игр и интерактивных сервисов.
                </p>
              </div>
            </div>
          </div>
        </section>

      </Container>

      {/* Обучение как прохождение кампании — тёмная секция во всю ширину */}
      <section className="relative mt-16 overflow-hidden bg-ink py-12 text-paper lg:py-16">
        <Container>
          <Glow className="left-1/4 top-0 size-[460px]" />
          <Glow className="-right-10 bottom-10 size-[360px]" />
          <div className="relative">
            <span className="text-[14px] uppercase tracking-wide text-primary">Student Journey</span>
            <h2 className="mt-5 font-display text-[28px] leading-tight lg:text-[40px]">
              Обучение как прохождение кампании
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {JOURNEY.map((j) => (
                <div
                  key={j.level}
                  className={`flex flex-col rounded-card p-6 lg:min-h-[300px] ${
                    j.boss
                      ? "bg-primary"
                      : "bg-gradient-to-b from-white/[0.07] to-white/[0.02] ring-1 ring-white/10"
                  }`}
                >
                  <span
                    className={`inline-flex self-start rounded-full px-4 py-1.5 text-[13px] font-semibold ${
                      j.boss ? "bg-black/25 text-white" : "bg-white/10 text-paper/80"
                    }`}
                  >
                    {j.level}
                  </span>
                  <h3 className="mt-5 font-display text-[20px] text-paper">{j.title}</h3>
                  <p
                    className={`mt-4 text-[14px] leading-snug lg:mt-auto lg:pt-6 ${
                      j.boss ? "text-white/80" : "text-paper/55"
                    }`}
                  >
                    {j.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        {/* Что можно собрать — bento */}
        <section className="mt-16">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">Что можно собрать</h2>
            <p className="text-[15px] leading-relaxed text-ink/60">
              В фокусе проекты, которые можно превратить в кейс для портфолио, стажировки
              или собственного продукта.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            {/* Мультиплеерная игра (3D) */}
            <div className="relative flex min-h-[300px] flex-col overflow-hidden rounded-card bg-ink p-8 text-paper">
              <Glow className="bottom-0 left-1/3 size-[320px]" />
              <div className="relative max-w-[360px]">
                <h3 className="font-display text-[26px]">Мультиплеерная игра</h3>
                <p className="mt-4 text-[15px] leading-snug text-paper/55">
                  Сетевая архитектура, синхронизация, backend и игровые события.
                </p>
              </div>
              <img
                src="/images/gamedev/multiplayer.webp"
                alt=""
                loading="lazy"
                className="relative mt-auto self-end w-[230px] object-contain"
              />
            </div>

            {/* Правая колонка */}
            <div className="flex flex-col gap-5">
              <div className="rounded-card border border-ink/10 bg-white p-7">
                <h3 className="font-display text-[24px] text-ink">AI для NPC</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Поведение персонажей, сценарии, нейронные сети и агенты.
                </p>
              </div>
              <div className="flex flex-1 flex-col rounded-card bg-primary p-7 text-white">
                <h3 className="font-display text-[24px]">Мобильный прототип</h3>
                <p className="mt-auto pt-6 text-[14px] leading-snug text-white/80">
                  Игровая механика, интерфейс, производительность и тестирование.
                </p>
              </div>
            </div>

            {/* Модуль движка — на всю ширину */}
            <div className="rounded-card bg-ink p-8 text-paper lg:col-span-2">
              <h3 className="font-display text-[26px]">Модуль движка</h3>
              <p className="mt-4 text-[15px] leading-snug text-paper/55">
                Графика, физика, инструменты редактора или оптимизация.
              </p>
            </div>
          </div>
        </section>

      </Container>

      {/* После выпуска — тёмная секция во всю ширину с карточкой внутри (как в макете) */}
      <section className="mt-16 bg-[#131317] py-12 text-paper lg:py-20">
        <Container>
          <div className="grid gap-10 rounded-card bg-ink p-7 lg:grid-cols-[1fr_1fr] lg:items-center lg:p-12">
            <div>
              <h2 className="font-display text-[34px] leading-[1.05] lg:text-[52px]">
                После выпуска ты не ограничен игровой студией
              </h2>
              <p className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-paper/55">
                GameDev даёт техническую базу для игр, интерактивных сервисов, ML, computer
                vision, backend, мобильной разработки и R&amp;D.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {ROLES.map((r) => (
                <span
                  key={r.name}
                  className={`rounded-full px-5 py-2.5 text-[15px] font-medium ${
                    r.blue ? "bg-primary text-white" : "bg-white/[0.07] text-paper/85"
                  }`}
                >
                  {r.name}
                </span>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        {/* CTA */}
        <section id="admission" className="mt-16 scroll-mt-28">
          <div className="grid gap-8 rounded-card bg-paper p-8 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
            <div className="flex flex-col gap-6">
              <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
                Хочешь делать игры как инженер?
              </h2>
              <p className="max-w-[460px] text-[16px] leading-relaxed text-ink/65">
                Поступай на магистерскую программу «Технологии разработки компьютерных игр»
                на кафедре ИУ-3 МГТУ им. Н.Э. Баумана.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href={PRIEM_URL} variant="primary" external>
                  Подать документы
                </Button>
                <Button href="/docs/plan-gamedev.pdf" variant="dark" external>
                  Смотреть учебный план
                </Button>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {ADMISSION.map((a) => (
                <div key={a.label} className="rounded-card bg-white p-6">
                  <span className="text-[14px] text-ink/45">{a.label}</span>
                  <p className={`mt-2 font-display text-[22px] ${a.accent ? "text-primary" : "text-ink"}`}>
                    {a.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
