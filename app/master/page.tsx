import type { Metadata } from "next";
import Link from "next/link";
import { Users, Calendar, Globe, Clock, Home, ScrollText, Cpu, Gamepad2, FileText } from "lucide-react";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { PhotoCollage } from "../components/PhotoCollage";
import { PRIEM_URL } from "@/lib/site";
import { TracksGrid } from "../components/home/Tracks";
import { Companies } from "../components/home/Companies";
import { FacultyPreview } from "../components/home/FacultyPreview";

export const metadata: Metadata = {
  title: "Магистратура",
  description:
    "Магистратура кафедры ИУ-3 «Информационные системы и телекоммуникации»: 2 года, очная форма, направления DigitalDev и GameDev.",
};

const TAGS = ["Машинное обучение", "Разработка", "Облачные сервисы"];

const STATS = [
  { value: "27", text: "Минимальный балл по вступительным" },
  { value: "24", text: "Бюджетных" },
  { value: "16", text: "На платной основе" },
];

const FEATURES = [
  { icon: Calendar, title: "2 года обучения" },
  { icon: Globe, title: "Очная форма" },
  { icon: Clock, title: "Отсрочка от армии" },
  { icon: Home, title: "Общежитие" },
  { icon: ScrollText, title: "Диплом государственного образца" },
  {
    icon: Cpu,
    title: "Направления подготовки",
    note: "09.04.02 «Информационные системы и технологии»",
    note2: "DigitalDev/GameDev",
  },
  { icon: Gamepad2, title: "GameDev", accent: true, href: "/gamedev" },
];

// Раскладка карточек-особенностей (как в макете):
// десктоп — 4+3 через 12-колоночную сетку, мобильный — пары с растяжками
const FEATURE_CLS = [
  "lg:col-span-3 max-lg:order-1",
  "lg:col-span-3 max-lg:order-2",
  "lg:col-span-3 max-lg:order-5",
  "lg:col-span-3 max-lg:order-4",
  "lg:col-span-3 max-lg:order-3 max-lg:col-span-2",
  "lg:col-span-5 max-lg:order-6 max-lg:col-span-2",
  "lg:col-span-4 max-lg:order-7 max-lg:col-span-2",
];

const LINKS = [
  "Правила приёма",
  "Актуальное расписание консультаций по вступительным испытаниям",
  "Программа вступительных испытаний",
  "Карта дисциплин",
  "Учебный план",
];

export default function MasterPage() {
  return (
    <div className="bg-gray pb-10 lg:pb-14">
      {/* Hero — тёмная секция во всю ширину (макет: Rectangle 45 1440×662 от низа шапки).
          Отступы по макету: кнопка «назад» 48px от верха, заголовок 61px ниже кнопки,
          описание 30px ниже заголовка, низ секции 174px после описания. */}
      <section className="bg-ink pb-6 pt-8 text-paper lg:pb-[174px] lg:pt-12">
        <Container>
          <BackLink label="назад" dark />
          <h1 className="font-display mt-[49px] text-[26px] leading-[1.3] sm:text-[38px] lg:mt-[61px] lg:max-w-[1232px] lg:text-[60px]">
            Магистратура{" "}
            <span className="box-decoration-clone rounded-[6px] bg-primary px-2.5 text-white">
              на кафедре ИУ-3
            </span>{" "}
            Информационные системы и{" "}телекоммуникации
          </h1>
          <p className="mt-5 max-w-[640px] text-[16px] leading-[1.2] text-muted lg:mt-[30px] lg:max-w-[850px] lg:text-[20px]">
            Научишься проектировать и поддерживать IT-системы, на которых держатся
            компании. Будешь создавать решения для бизнеса, производства и не только
          </p>
          <img
            src="/images/programs/master-hero.webp"
            width={600}
            height={662}
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none relative z-10 -mb-32 ml-auto mr-0 mt-6 w-[330px] max-w-full select-none lg:hidden"
          />
        </Container>
      </section>

      <Container>
        {/* Статистика */}
        <div className="relative mt-40 rounded-card border border-[#cfdfff] bg-white p-7 lg:mt-[36px] lg:p-10">
          <img
            src="/images/programs/master-hero.webp"
            width={600}
            height={662}
            alt=""
            aria-hidden
            fetchPriority="high"
            className="pointer-events-none absolute -top-[245px] right-[-26px] hidden w-[490px] select-none lg:block"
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
          <div className="mt-8 flex flex-col gap-4 border-t border-ink/8 pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[22px] font-bold text-primary lg:text-[26px]">Специальность</span>
              <p className="mt-1 text-[15px] font-medium text-ink/45">Вступительный экзамен</p>
            </div>
            <div className="text-right">
              <div className="font-display text-[40px] leading-none text-primary lg:text-[52px]">
                489 тыс. ₽
              </div>
              <p className="mt-2 text-[15px] font-medium text-ink/45">Стоимость обучения (2026 г.)</p>
            </div>
          </div>
        </div>

        {/* Особенности */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-12 lg:gap-5">
          {FEATURES.map((f, i) => {
            const inner = (
              <>
                <span
                  className={`flex size-12 items-center justify-center rounded-full ${
                    f.accent ? "bg-white/15 text-white" : "bg-[#eef4ff] text-primary"
                  }`}
                >
                  <f.icon className="size-6" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="font-display flex items-end justify-between gap-2 text-[18px] leading-snug">
                    {f.title}
                    {f.href && <ArrowUpRight className="size-6 shrink-0" />}
                  </h3>
                  {f.note && <p className="mt-2 text-[14px] leading-snug text-ink/55">{f.note}</p>}
                  {f.note2 && <p className="mt-2 text-[14px] leading-snug text-ink/55">{f.note2}</p>}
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

        {/* Фото-коллаж */}
        <PhotoCollage />

      </Container>

      {/* Полезные ссылки — секция на светлом фоне, тёмные карточки (как в макете) */}
      <Container>
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Полезные ссылки</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LINKS.map((l) => {
              const isPlan = l === "Учебный план";
              return (
              <a
                key={l}
                href={isPlan ? "/docs/plan-master.pdf" : "#"}
                target={isPlan ? "_blank" : undefined}
                rel={isPlan ? "noopener noreferrer" : undefined}
                className="group flex min-h-[200px] flex-col justify-between rounded-card bg-ink p-6 text-paper transition-colors hover:bg-[#26262d]"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-white/10">
                  <FileText className="size-5" />
                </span>
                <span className="flex items-end justify-between gap-3">
                  <h3 className="font-display text-[17px] leading-snug text-paper">{l}</h3>
                  <ArrowUpRight className="size-6 shrink-0 text-paper transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </a>
              );
            })}
            <a
              href={PRIEM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[200px] flex-col justify-between gap-6 rounded-card bg-primary p-6 transition-colors hover:bg-primary-hover"
            >
              <span className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                  <Users className="size-5" />
                </span>
                <p className="text-[15px] leading-snug text-white/90">
                  Все документы можно подать через кабинет абитуриента на сайте Приёмной комиссии
                  МГТУ им. Н. Э. Баумана
                </p>
              </span>
              <span className="flex items-end justify-between text-[17px] font-bold text-white">
                Подать документы
                <ArrowUpRight className="size-6" />
              </span>
            </a>
          </div>
        </section>

      </Container>

      {/* Компании — тёмная лента с логотипами, как на главной */}
      <div className="mt-16">
        <Companies />
      </div>

      <Container>
        {/* Кем работать */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Кем ты можешь работать
          </h2>
          <TracksGrid />
        </section>

      </Container>

      {/* Профессорско-преподавательский состав — как на главной */}
      <FacultyPreview />
    </div>
  );
}
