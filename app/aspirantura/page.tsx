import type { Metadata } from "next";
import Link from "next/link";
import { Users, Calendar, BookOpen, Award, Clock, ScrollText, Home, Cpu, Newspaper } from "lucide-react";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/ui/Button";
import { PRIEM_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Аспирантура",
  description:
    "Аспирантура кафедры ИУ-3 «Информационные системы и телекоммуникации» МГТУ им. Н.Э. Баумана: научная специальность 2.3.5, срок обучения 3 года, направления исследований и научные траектории.",
};

const TAGS = ["Исследование", "Программы", "Компьютерные сети", "Наука и R&D"];

const STATS = [
  { value: "21", text: "Общее количество мест" },
  { value: "11", text: "Бюджетных" },
  { value: "10", text: "На платной основе" },
];

const FEATURES = [
  { icon: Calendar, title: "3 года обучения" },
  { icon: BookOpen, title: "Очная форма" },
  { icon: Award, title: "Кандидат наук", label: "Ученая степень" },
  { icon: Clock, title: "Отсрочка от армии" },
  { icon: ScrollText, title: "Диплом государственного образца" },
  { icon: Home, title: "Общежитие" },
  {
    icon: Cpu,
    title: "Направление подготовки",
    note: "2.3.5 «Математическое и программное обеспечение вычислительных систем, комплексов и компьютерных сетей»",
    wide: true,
  },
];

const PATH = [
  {
    stage: "1 год",
    title: "Выбор темы",
    text: "Формулируешь научную задачу, выбираешь руководителя и погружаешься в предметную область.",
  },
  {
    stage: "2 год",
    title: "Исследование",
    text: "Проводишь эксперименты, готовишь публикации, участвуешь в семинарах и конференциях.",
  },
  {
    stage: "3 год",
    title: "Диссертация",
    text: "Оформляешь результаты исследования и готовишь работу к защите.",
  },
];

const DIRECTIONS = [
  { img: "ai", title: "Искусственный интеллект", text: "ML, компьютерное зрение, интеллектуальный анализ данных" },
  { img: "compute", title: "Вычислительные системы", text: "Архитектура, высоконагруженные и распределённые системы" },
  { img: "network", title: "Компьютерные сети", text: "Телекоммуникации, сетевые протоколы, облачные технологии" },
  { img: "embedded", title: "Embedded Systems", text: "ARM, микроконтроллеры, аппаратно-программные комплексы" },
  { img: "software", title: "Программная инженерия", text: "Архитектура ПО, DevOps, проектирование сложных систем" },
  { img: "is", title: "Информационные системы", text: "Цифровые платформы, корпоративные и распределённые ИС" },
];

// Научная среда — карточки без иконок, «лесенкой»; порядок и смещения как в макете.
const ENVIRONMENT = [
  { title: "Публикации", text: "Статьи, монографии, материалы конференций", offset: "lg:mt-10", minH: "lg:min-h-[340px]" },
  { title: "Семинары", text: "Доклады аспирантов и обсуждение научных результатов", offset: "lg:mt-[88px]", minH: "lg:min-h-[290px]" },
  { title: "Диссертации", text: "Подготовка и защита кандидатской работы", offset: "lg:mt-0", minH: "lg:min-h-[300px]" },
];

const TECH_TAGS = [
  "C / C++", "C# / .NET", "Java", "Python", "ARM", "Linux", "SQL",
  "Микроконтроллеры", "DSP", "Облачные вычисления", "Распределённые системы",
  "Computer Vision", "Machine Learning", "IoT", "Android",
];

const CAREER_TAGS = [
  "Научный сотрудник", "Преподаватель", "R&D Engineer", "Системный архитектор",
  "Research Engineer", "ML / CV Researcher", "Специалист по сетевым системам",
  "Разработчик распределённых систем",
];

/** Синяя плашка-подсветка слова (как в макете hero). */
function HL({ children }: { children: React.ReactNode }) {
  return (
    <span className="box-decoration-clone rounded-lg bg-primary px-2.5 py-1.5 text-white">
      {children}
    </span>
  );
}

export default function AspiranturaPage() {
  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Hero — тёмная секция на всю ширину */}
      <section className="relative z-20 overflow-visible bg-ink text-paper">
        <Container className="relative py-10 lg:py-14">
          <div className="mb-6">
            <BackLink label="назад" dark />
          </div>
          <span className="hidden rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-medium text-paper/80 lg:inline-flex">
            аспирантура
          </span>
          <h1 className="font-display mt-5 max-w-[900px] text-[28px] leading-[1.3] sm:text-[42px] sm:leading-[1.35] lg:text-[56px]">
            Аспирантура <HL>на кафедре ИУ-3</HL> Информационные системы и телекоммуникации
          </h1>
          <p className="mt-6 max-w-[620px] text-[16px] leading-relaxed text-paper/60 lg:text-[18px]">
            Научный трек для тех, кто хочет заниматься исследованиями в области
            программного обеспечения, вычислительных систем, компьютерных сетей и 
            инженерных IT-решений
          </p>
          {/* В мобильном макете кнопки в hero нет — только на десктопе */}
          <div className="hidden lg:block">
            <Button href={PRIEM_URL} external variant="light" className="mt-8">
              Подать документы
            </Button>
          </div>

          {/* 3D-иллюстрация — выходит за нижний край hero на карточку поступления */}
          <img
            src="/images/directions/aspirant.webp"
            width={321}
            height={317}
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none relative z-10 mx-auto -mb-32 mt-6 w-[300px] max-w-full select-none lg:absolute lg:bottom-0 lg:right-4 lg:mx-0 lg:mb-0 lg:mt-0 lg:w-[300px] lg:translate-y-[28%] xl:right-12 xl:w-[350px]"
          />
        </Container>
      </section>

      <Container className="pt-40 lg:pt-8">
        {/* Поступление: статистика */}
        <div className="relative rounded-card border border-primary/15 bg-white p-7 lg:p-10">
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
          <div className="mt-10 flex flex-col gap-6 border-t border-ink/8 pt-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-display text-[26px] leading-none text-primary lg:text-[30px]">
                Специальность
              </div>
              <p className="mt-2 text-[15px] font-medium text-ink/45">Вступительные испытания</p>
            </div>
            <div className="sm:text-right">
              <div className="font-display text-[40px] leading-none text-primary lg:text-[52px]">
                499 тыс. ₽
              </div>
              <p className="mt-2 text-[15px] font-medium text-ink/45">Стоимость обучения (2026 г.)</p>
            </div>
          </div>
        </div>

        {/* Особенности — 4 колонки */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className={`flex min-h-[190px] flex-col justify-between rounded-card border border-[#cfdfff] bg-white p-7 ${
                f.wide ? "lg:col-span-2" : ""
              }`}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-primary text-white">
                <f.icon className="size-6" />
              </span>
              <div>
                {f.label && <p className="text-[13px] text-ink/45">{f.label}</p>}
                <h3 className="font-display text-[18px] leading-snug text-ink">{f.title}</h3>
                {f.note && <p className="mt-2 text-[14px] leading-snug text-ink/55">{f.note}</p>}
              </div>
            </div>
          ))}
        </div>

        {/* Твой путь — тёмная секция, белые карточки */}
        <section className="mt-6 rounded-card bg-ink p-8 text-paper lg:p-14">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Твой путь в МГТУ им. Н.Э. Баумана
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PATH.map((p) => (
              <div
                key={p.stage}
                className="flex min-h-[300px] flex-col justify-between rounded-card bg-white p-7 text-ink"
              >
                <div>
                  <span className="font-display text-[22px] text-primary">{p.stage}</span>
                  <h3 className="font-display mt-3 text-[18px] leading-snug text-ink">{p.title}</h3>
                </div>
                <p className="text-[14px] leading-snug text-ink/50">{p.text}</p>
              </div>
            ))}
            <a
              href="#"
              className="group flex min-h-[300px] flex-col justify-between rounded-card bg-primary p-7 text-white transition-colors hover:bg-primary-hover"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
                <Newspaper className="size-6" />
              </span>
              <span>
                <span className="block text-[18px] font-semibold leading-snug">Научная деятельность</span>
                <span className="mt-2 flex items-center gap-2 text-[14px] text-white/80">
                  Перейти к публикациям и исследованиям
                  <ArrowUpRight className="size-4 shrink-0" />
                </span>
              </span>
            </a>
          </div>
        </section>

        {/* Направления исследований — тёмные карточки */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Направления исследований
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DIRECTIONS.map((d) => (
              <div
                key={d.title}
                className="flex flex-col justify-between gap-6 rounded-[28px] bg-ink p-7 text-paper"
              >
                <img
                  src={`/images/aspirantura/dir-${d.img}.webp`}
                  alt=""
                  aria-hidden
                  loading="lazy"
                  className="h-[180px] w-auto self-center object-contain lg:h-[210px]"
                />
                <div>
                  <h3 className="font-display text-[18px] leading-snug">{d.title}</h3>
                  <p className="mt-2 text-[14px] leading-snug text-paper/55">{d.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Научная среда кафедры */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Научная среда кафедры
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
            {ENVIRONMENT.map((e, i) => (
              <div key={e.title} className={`relative ${e.offset}`}>
                {/* синяя подложка только у первой карточки — повёрнута, как в макете */}
                {i === 0 && (
                  <span
                    aria-hidden
                    className="absolute inset-0 hidden rotate-6 rounded-[28px] bg-primary lg:block"
                  />
                )}
                <div
                  className={`relative flex min-h-[230px] flex-col justify-between rounded-[28px] bg-ink p-7 text-paper ${e.minH}`}
                >
                  <h3 className="font-display text-[18px] leading-snug">{e.title}</h3>
                  <p className="mt-2 text-[14px] leading-snug text-paper/55">{e.text}</p>
                </div>
              </div>
            ))}
            <Link
              href="/faculty"
              className="group flex min-h-[230px] flex-col justify-between rounded-[28px] bg-primary p-7 text-white transition-colors hover:bg-primary-hover lg:mt-[76px] lg:min-h-[300px]"
            >
              <h3 className="font-display text-[18px] leading-snug">Преподаватели</h3>
              <div>
                <p className="text-[14px] leading-snug text-white/80">
                  Научные руководители и исследовательские направления
                </p>
                <ArrowUpRight className="mt-4 size-6 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </Link>
          </div>
        </section>

        {/* Технологии и траектории после аспирантуры */}
        <section className="mt-16">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
              Технологии и траектории после аспирантуры
            </h2>
            <p className="text-[15px] leading-relaxed text-ink/55">
              Исследовательская работа на ИУ-3 строится вокруг инженерного IT-стека.
              Эти направления могут стать основой для научной, преподавательской или
              R&amp;D-карьеры.
            </p>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {/* Технологии — светлая */}
            <div className="rounded-card border border-ink/8 bg-white p-8">
              <h3 className="font-display text-[18px] leading-snug text-ink">
                Технологии и направления, которые лягут в основу исследования
              </h3>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {TECH_TAGS.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-gray px-4 py-2 text-[14px] font-medium text-primary"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            {/* Траектории — тёмная */}
            <div className="rounded-card bg-ink p-8 text-paper">
              <h3 className="font-display text-[18px] leading-snug">
                Профессиональные и исследовательские траектории
              </h3>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {CAREER_TAGS.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-white px-5 py-2.5 text-[15px] font-medium text-ink"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA — светлая карточка с иллюстрацией */}
        <section className="mt-16 rounded-card bg-paper p-8 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <img
              src="/images/aspirantura/cta.webp"
              alt=""
              aria-hidden
              loading="lazy"
              className="pointer-events-none mx-auto w-[320px] select-none lg:mx-0 lg:w-[440px]"
            />
            <div>
              <h2 className="font-display text-[26px] leading-tight text-ink lg:text-[36px]">
                Хочешь заниматься наукой?
              </h2>
              <p className="mt-4 max-w-[520px] text-[16px] leading-relaxed text-ink/60">
                Поступай в аспирантуру ИУ-3 и развивай исследовательскую тему в области
                программного обеспечения, вычислительных систем, компьютерных сетей и 
                инженерных IT-решений.
              </p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <a
                  href="/docs/plan-aspirantura.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-card bg-ink p-6 text-paper transition-colors hover:bg-[#202026]"
                >
                  <span className="text-[17px] font-semibold leading-snug">Смотреть<br />учебный план</span>
                  <ArrowUpRight className="size-6 shrink-0 text-paper/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={PRIEM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-card bg-primary p-6 text-white transition-colors hover:bg-primary-hover"
                >
                  <span className="text-[17px] font-semibold leading-snug">
                    Подать документы
                    <span className="mt-1 block text-[13px] font-normal text-white/80">
                      через кабинет абитуриента
                    </span>
                  </span>
                  <ArrowUpRight className="size-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}
