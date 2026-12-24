import type { Metadata } from "next";
import Link from "next/link";
import { Users, Calendar, BookOpen, Clock, ScrollText, Home, Cpu, FileText, Atom, Sigma, ChevronDown, CandlestickChart } from "lucide-react";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { PhotoCollage } from "../components/PhotoCollage";
import { TracksGrid } from "../components/home/Tracks";

export const metadata: Metadata = {
  title: "Бакалавриат",
  description:
    "Бакалавриат кафедры ИУ-3 «Информационные системы и телекоммуникации»: 4 года, очная форма, проходные баллы и программа обучения.",
};

const TAGS = ["Исследование", "Разработка", "IT-внедрение", "IT-поддержка"];

const STATS = [
  { value: "73", text: "Общее количество мест" },
  { value: "54", text: "Бюджетных" },
  { value: "19", text: "На платной основе" },
];

const FEATURES = [
  { icon: Calendar, title: "4 года обучения" },
  { icon: BookOpen, title: "Очная форма" },
  { icon: Clock, title: "Отсрочка от армии" },
  { icon: ScrollText, title: "Диплом государственного образца" },
  { icon: Home, title: "Общежитие" },
  {
    icon: Cpu,
    title: "Направление подготовки",
    note: "09.03.02 «Информационные системы и технологии»",
  },
  {
    icon: CandlestickChart,
    title: "FinTech",
    note: "Двойной диплом с Финансовым университетом при Правительстве РФ",
    accent: true,
    href: "/fintech",
  },
];

// Мобильная раскладка карточек-особенностей (порядок и растяжение как в макете)
const FEATURE_CLS = [
  "max-lg:order-1",
  "max-lg:order-2",
  "max-lg:order-5",
  "max-lg:order-3 max-lg:col-span-2",
  "max-lg:order-4",
  "max-lg:order-6 max-lg:col-span-2",
  "lg:col-span-3 max-lg:order-7 max-lg:col-span-2",
];

const PATH = [
  {
    stage: "1–2 курс",
    title: "Общеуниверские компетенции",
    text: "Построишь фундаментальную базу, которая позволит тебе стать экспертом в любой выбранной специальности.",
  },
  {
    stage: "2–3 курс",
    title: "Выбор и погружение в специальность",
    text: "После 2-го курса будешь готов приступить к оплачиваемой стажировке при желании и хорошей успеваемости.",
  },
  {
    stage: "4 курс",
    title: "Свой проект",
    text: "Изучишь дисциплины на продвинутом уровне для буста в карьере.",
  },
  {
    stage: "Карьера",
    title: "Бизнес или наука",
    text: "Будешь обладать необходимыми знаниями и опытом для успешного старта в топовой компании.",
  },
];

const BASE_COMPETENCIES = [
  "Информатика",
  "Математика",
  "Алгоритмы и структуры данных",
  "Прикладная механика и основы конструирования приборов",
];

const DEEP_COMPETENCIES = [
  "Разработка программного обеспечения",
  "Интеллектуальные системы и технологии",
  "Проектно-технологическая практика",
  "Разработка мультисервисных приложений мобильных ОС",
  "Корпоративные информационные системы",
  "Обработка и распознавание биометрии",
  "Распознавание ситуаций в видеопотоке",
  "Схемотехника электронных устройств",
  "Биометрические технологии в информационных системах",
];

const EXAMS = [
  { subject: "Физика", score: "46", icon: Atom },
  { subject: "Математика профильная", score: "46", icon: Sigma },
  { subject: "Русский язык", score: "46", icon: BookOpen },
];

// Динамика среднего балла (для линейного графика)
const DYNAMICS = [
  { year: "2023", value: 279 },
  { year: "2024", value: 285 },
  { year: "2025", value: 287.9 },
];

export default function BachelorPage() {
  return (
    <div className="bg-gray pb-10 lg:pb-14">
      {/* Hero — тёмная секция во всю ширину (макет: Rectangle 45 1440×662 от низа шапки).
          Отступы по макету: кнопка «назад» 48px от верха, заголовок 61px ниже кнопки,
          описание 30px ниже заголовка, низ секции 174px после описания. */}
      <section className="bg-ink pb-6 pt-8 text-paper lg:pb-[174px] lg:pt-12">
        <Container>
          <BackLink label="назад" dark />
        </Container>
        <Container className="relative">
          <h1 className="font-display mt-[49px] text-[26px] leading-[1.3] sm:text-[38px] lg:mt-[61px] lg:max-w-[1232px] lg:text-[60px]">
            Бакалавриат{" "}
            <span className="box-decoration-clone rounded-[6px] bg-primary px-2.5 text-white">
              на кафедре ИУ-3
            </span>{" "}
            Информационные системы и телекоммуникации
          </h1>
          <p className="mt-5 max-w-[640px] text-[16px] leading-[1.2] text-muted lg:mt-[30px] lg:max-w-[850px] lg:text-[20px]">
            Научишься проектировать и поддерживать IT-системы, на которых держатся
            компании. Будешь создавать решения для бизнеса, производства и не только
          </p>
          {/* 3D-иконка: на мобильном в потоке в тёмной секции, на десктопе — в карточке ниже */}
          <img
            src="/images/programs/bachelor-hero.webp"
            width={600}
            height={600}
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none relative z-10 -mb-32 ml-auto mr-0 mt-6 w-[320px] max-w-full select-none lg:hidden"
          />
        </Container>
      </section>

      <Container>
        {/* Поступление: статистика */}
        <div className="relative mt-40 rounded-card border border-[#cfdfff] bg-white p-7 lg:mt-[65px] lg:p-10">
          <img
            src="/images/programs/bachelor-hero.webp"
            width={600}
            height={600}
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none absolute -top-[268px] right-[54px] hidden w-[373px] select-none lg:block"
          />
          <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white">
            <Users className="size-6" />
          </span>
          <div className="mt-6 flex flex-wrap gap-3">
            {TAGS.map((t) => (
              <span key={t} className="rounded-full bg-gray px-4 py-2 text-[14px] text-ink/80">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-8 grid gap-8 sm:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.text}>
                <div className="font-display text-[44px] leading-none lg:text-[56px]">{s.value}</div>
                <p className="mt-3 text-[15px] font-medium text-ink/45">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 border-t border-ink/8 pt-6 text-right">
            <div className="font-display text-[40px] leading-none text-primary lg:text-[52px]">
              499 тыс. ₽
            </div>
            <p className="mt-2 text-[15px] font-medium text-ink/45">Стоимость обучения (2026 г.)</p>
          </div>
        </div>

        {/* Особенности */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-5">
          {FEATURES.map((f, i) => {
            const inner = (
              <>
                <span
                  className={`flex size-12 items-center justify-center rounded-full ${
                    f.accent ? "bg-white/15 text-white" : "bg-primary text-white"
                  }`}
                >
                  <f.icon className="size-6" />
                </span>
                <div>
                  <h3 className="font-display flex items-end justify-between gap-2 text-[18px] leading-snug">
                    {f.title}
                    {f.href && <ArrowUpRight className="size-6 shrink-0" />}
                  </h3>
                  {f.note && (
                    <p className={`mt-2 text-[14px] leading-snug ${f.accent ? "text-white/70" : "text-ink/55"}`}>
                      {f.note}
                    </p>
                  )}
                </div>
              </>
            );
            const cls = `flex flex-col justify-between gap-10 rounded-card p-5 lg:gap-12 lg:p-7 ${
              f.accent ? "bg-primary text-white" : "border border-[#cfdfff] bg-white text-ink"
            } ${FEATURE_CLS[i]}`;
            return f.href ? (
              <Link
                key={f.title}
                href={f.href}
                className={`${cls} transition-transform hover:-translate-y-0.5`}
              >
                {inner}
              </Link>
            ) : (
              <div key={f.title} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>

      </Container>

      {/* Твой путь — тёмная секция во всю ширину экрана */}
      <section className="mt-12 bg-ink py-12 text-paper lg:mt-16 lg:py-16">
        <Container>
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Твой путь в МГТУ им. Н.Э. Баумана
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PATH.map((p) => (
              <div key={p.stage} className="flex flex-col rounded-card bg-[#202026] p-7">
                <span className="font-display text-[24px] text-primary">{p.stage}</span>
                <h3 className="font-display mt-3 text-[18px] leading-snug text-paper">{p.title}</h3>
                <p className="mt-6 text-[14px] leading-snug text-paper/55">{p.text}</p>
              </div>
            ))}
            <a
              href="/docs/plan-bachelor.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[180px] flex-col justify-between rounded-card bg-primary p-7 transition-colors hover:bg-primary-hover"
            >
              <span className="flex items-center gap-3 text-[18px] font-semibold text-white">
                <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
                  <FileText className="size-5" />
                </span>
                Учебный план
              </span>
              <ArrowUpRight className="size-7 self-end text-white" />
            </a>
          </div>
        </Container>
      </section>

      <Container>
        {/* Программа обучения */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Программа обучения</h2>

          {/* Таймлайн-селектор курсов (десктоп) */}
          <div className="mt-8 hidden items-center gap-2 text-[16px] font-semibold lg:flex">
            <span className="text-primary">1–2 курс</span>
            <span className="mx-3 h-px flex-1 bg-primary/30" />
            <span className="text-primary">2–4 курсы</span>
            <span className="ml-3 h-px w-24 border-t border-dashed border-ink/25" />
          </div>

          {/* Десктоп: две отдельные карточки, как в макете */}
          <div className="mt-8 hidden gap-5 lg:grid lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-card bg-paper p-8 lg:p-10">
              <h3 className="font-display text-[18px] text-primary">Технологические компетенции</h3>
              <ul className="mt-5 space-y-4">
                {BASE_COMPETENCIES.map((c) => (
                  <li key={c} className="text-[16px] leading-snug text-ink/85">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-card bg-paper p-8 lg:p-10">
              <h3 className="font-display text-[18px] leading-snug text-primary">
                Глубокая экспертиза для построения карьеры в индустрии или науке
              </h3>
              <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {DEEP_COMPETENCIES.map((c) => (
                  <li key={c} className="text-[15px] leading-snug text-ink/80">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Мобильный: аккордеоны по курсам, как в макете */}
          <div className="mt-6 flex flex-col gap-4 lg:hidden">
            <details open className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl bg-white px-5 py-4 text-[16px] font-bold text-primary ring-1 ring-ink/5 [&::-webkit-details-marker]:hidden">
                1–2 курс
                <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 rounded-card bg-white p-5 ring-1 ring-ink/5">
                <h3 className="font-display text-[18px] leading-snug text-primary">
                  Технологические компетенции
                </h3>
                <ul className="mt-4 space-y-3">
                  {BASE_COMPETENCIES.map((c) => (
                    <li key={c} className="text-[15px] leading-snug text-ink/85">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
            <details open className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl bg-white px-5 py-4 text-[16px] font-bold text-primary ring-1 ring-ink/5 [&::-webkit-details-marker]:hidden">
                2–4 курсы
                <ChevronDown className="size-5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-2 rounded-card bg-white p-5 ring-1 ring-ink/5">
                <h3 className="font-display text-[18px] leading-snug text-primary">
                  Глубокая экспертиза для построения карьеры в индустрии или науке
                </h3>
                <ul className="mt-4 space-y-3">
                  {DEEP_COMPETENCIES.map((c) => (
                    <li key={c} className="text-[15px] leading-snug text-ink/85">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          </div>
        </section>

        {/* Фото-коллаж */}
        <PhotoCollage />

        {/* Проходные баллы */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Проходные баллы</h2>
          <div className="mt-6 flex items-center gap-2 text-[14px]">
            <span className="font-bold text-primary">*</span>
            <span className="font-medium text-ink/45">Минимальные баллы</span>
            <span className="flex size-5 items-center justify-center rounded-full bg-[#dce9ff] text-[11px] font-bold text-primary">
              ?
            </span>
          </div>
          <div className="mt-4 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Минимальные баллы ЕГЭ */}
            <div className="rounded-card bg-paper p-5 lg:p-8">
              <h3 className="text-[15px] text-ink/45">Обязательные предметы ЕГЭ</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {EXAMS.map((e) => (
                  <li
                    key={e.subject}
                    className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#cfdfff] bg-white text-primary">
                        <e.icon className="size-5" strokeWidth={1.8} />
                      </span>
                      <span className="text-[16px] font-semibold text-ink">{e.subject}</span>
                    </span>
                    <span className="text-[22px] font-bold text-primary">
                      {e.score}
                      <sup className="text-[13px] text-ink/40">*</sup>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Динамика среднего балла — только десктоп (в мобильном макете её нет) */}
            <div className="hidden rounded-card bg-paper p-8 lg:block">
              <h3 className="font-display text-[18px]">Динамика среднего балла</h3>
              <ScoreChart />
            </div>
          </div>

          {/* Итоговые баллы */}
          <div className="mt-5 grid grid-cols-2 gap-4 lg:mt-8 lg:flex lg:justify-end lg:gap-16">
            {[
              ["284", "Проходной балл 2025"],
              ["287.9", "Средний балл 2025"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-card bg-paper p-5 lg:bg-transparent lg:p-0 lg:text-right">
                <span className="font-display text-[26px] text-primary lg:text-[32px]">{v}</span>
                <p className="mt-1 text-[14px] text-ink/55">{l}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Кем работать */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Кем ты можешь работать
          </h2>
          <TracksGrid />
        </section>

      </Container>
    </div>
  );
}

/** Линейный график динамики среднего балла. */
function ScoreChart() {
  const w = 520;
  const h = 180;
  const pad = 24;
  const min = 275;
  const max = 292;
  const pts = DYNAMICS.map((d, i) => {
    const x = pad + (i / (DYNAMICS.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (d.value - min) / (max - min)) * (h - pad * 2);
    return { ...d, x, y };
  });
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const area = `${line} L ${pts[pts.length - 1].x} ${h - pad} L ${pts[0].x} ${h - pad} Z`;

  return (
    <div className="mt-6">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="График роста среднего балла">
        <defs>
          <linearGradient id="bachArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a63f6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2a63f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={pad}
            x2={w - pad}
            y1={pad + (i / 2) * (h - pad * 2)}
            y2={pad + (i / 2) * (h - pad * 2)}
            stroke="#1a1a1f"
            strokeOpacity="0.06"
          />
        ))}
        <path d={area} fill="url(#bachArea)" />
        <path d={line} fill="none" stroke="#2a63f6" strokeWidth="3" strokeLinecap="round" />
        {pts.map((p) => (
          <g key={p.year}>
            <circle cx={p.x} cy={p.y} r="6" fill="#fff" stroke="#2a63f6" strokeWidth="3" />
            <text x={p.x} y={h - 6} textAnchor="middle" className="fill-ink/45" fontSize="13">
              {p.year}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
