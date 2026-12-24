import type { Metadata } from "next";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/ui/Button";

export const metadata: Metadata = {
  title: "Лаборатория кафедры",
  description:
    "Учебные и научные лаборатории кафедры ИУ-3: микропроцессорная техника, телекоммуникации, электроника, ПЛИС и человеко-машинное взаимодействие.",
};

const STATS = [
  { value: "5", text: "учебных и научных лабораторий на кафедре" },
  { value: "2005", text: "год основания лаборатории человеко-машинного взаимодействия" },
  { value: "ТОП", text: "технологий и программ ведущих производителей" },
];

type LabCard = { title: string; desc: string; tags: string[]; dark?: boolean };
const LAB_CARDS: LabCard[] = [
  { title: "Микропроцессорная техника", desc: "Ассемблер, микропроцессорные системы, интерфейсы, DSP и цифровая обработка сигналов.", tags: ["Ассемблер", "DSP"], dark: true },
  { title: "Телекоммуникационные технологии", desc: "Сетевые протоколы, локальные и глобальные сети, настройка оборудования Cisco.", tags: ["Cisco", "Сети", "Сертификация"] },
  { title: "Электроника", desc: "Основы электроники, аналоговые и цифровые устройства, измерительная техника.", tags: ["Осциллографы", "Мультиметры"] },
  { title: "Проектирование цифровых устройств", desc: "ПЛИС, системы на кристалле, Quartus, цифровые модули и процессорные системы.", tags: ["ПЛИС", "SoC", "Altera"] },
  { title: "Человеко-машинное взаимодействие", desc: "AI, computer vision, распознавание образов, интеллектуальные интерфейсы и мультиагентные системы.", tags: ["AI", "CV", "Интерфейсы"], dark: true },
  { title: "Проекты студентов", desc: "На базе лабораторий студенты делают курсовые, дипломы, НИР и реальные электронные устройства.", tags: ["Курсовые", "Дипломы", "НИР"] },
];

const LEARN_ITEMS = [
  { title: "Микропроцессорные системы", icon: "micro" },
  { title: "ПЛИС и системы на кристалле", icon: "fpga" },
  { title: "Сетевые технологии и протоколы", icon: "network" },
  { title: "Компьютерное зрение и распознавание образов", icon: "vision" },
  { title: "Аналоговая и цифровая электроника", icon: "electronics" },
  { title: "Человеко-машинные интерфейсы", icon: "hmi" },
];

type Detail = {
  slug: string;
  title: string;
  cols: { heading: string; lines: string[] }[];
  bottom: { heading: string; text: string };
};
const LAB_DETAILS: Detail[] = [
  {
    slug: "micro",
    title: "Микропроцессорная техника",
    cols: [
      { heading: "Что изучают", lines: ["программирование на ассемблере", "проектирование микропроцессорных систем", "работу интерфейсов и периферийных устройств", "цифровую обработку сигналов"] },
      { heading: "Инструменты", lines: ["отладочные платы", "внутрисхемные эмуляторы", "аппаратные и программные средства проектирования", "платформы сигнальных процессоров"] },
    ],
    bottom: { heading: "Что получает студент", text: "Студенты могут создавать реальные электронные микропроцессорные устройства и использовать лабораторию для научной работы, курсовых и дипломных проектов." },
  },
  {
    slug: "telecom",
    title: "Телекоммуникационные технологии",
    cols: [
      { heading: "Что изучают", lines: ["сетевые технологии и протоколы", "принципы построения локальных и глобальных сетей", "настройку и сопровождение сетевой инфраструктуры"] },
      { heading: "Особенность", lines: ["Оборудование и учебные материалы предоставлены в рамках программы локальной сетевой академии Cisco"] },
    ],
    bottom: { heading: "Возможность", text: "Студенты кафедры могут готовиться к международным квалификационным сертификатам по программам сетевой академии." },
  },
  {
    slug: "electronics",
    title: "Электроника",
    cols: [
      { heading: "Что изучают", lines: ["основы электроники", "аналоговые и цифровые устройства", "измерительную технику", "экспериментальные исследования"] },
      { heading: "Оборудование", lines: ["цифровые осциллографы", "мультиметры", "функциональные генераторы", "блоки питания"] },
    ],
    bottom: { heading: "Где применяется", text: "Лаборатория используется для практических занятий, курсового и дипломного проектирования, а также научно-исследовательских работ." },
  },
  {
    slug: "fpga",
    title: "Проектирование цифровых устройств",
    cols: [
      { heading: "Что изучают", lines: ["проектирование ПЛИС", "создание систем на кристалле", "языки описания цифровых устройств", "разработку ПО для процессорных модулей"] },
      { heading: "Инструменты", lines: ["Отладочные стенды, САПР Quartus и элементная база Altera"] },
    ],
    bottom: { heading: "Главная идея", text: "На одном кристалле можно разместить процессорное ядро, память, цифровые модули и интерфейсы. Это позволяет создавать компактные и производительные узлы современных систем." },
  },
  {
    slug: "hmi",
    title: "Человеко-машинные интерфейсы",
    cols: [
      { heading: "О лаборатории", lines: ["Лаборатория создана в 2005 году для исследований интеллектуальных интерфейсов, компьютерного зрения, искусственного интеллекта и распознавания образов"] },
      { heading: "Направления", lines: ["интеллектуальные интерфейсы", "компьютерное зрение", "распознавание образов", "мультиагентные системы"] },
    ],
    bottom: { heading: "Проекты и партнёрства", text: "В рамках НИР с Philips и NXP Semiconductors была разработана система мультимодального управления телевизором. Совместно с AgentLab проводятся исследования мультиагентных систем." },
  },
];

const PARTNERS = ["1", "2", "3", "4", "5", "6", "7"];

export default function LabsPage() {
  return (
    <div className="bg-gray pb-10 lg:pb-14">
      {/* Hero — тёмная секция во всю ширину экрана */}
      <section className="relative overflow-hidden bg-[#131317] pt-8 text-paper lg:pt-10">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 55% at 50% 62%, rgba(42,99,246,0.30) 0%, rgba(42,99,246,0.10) 42%, rgba(19,19,23,0) 72%), linear-gradient(180deg, #17171d 0%, #131317 100%)",
          }}
          aria-hidden
        />
        {/* В мобильном макете кнопки «назад» в этой секции нет */}
        <Container className="relative hidden lg:block">
          <BackLink label="назад" dark />
        </Container>
        <Container className="relative mt-2 grid gap-8 pb-16 lg:mt-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28">
          <div className="flex flex-col gap-6">
            <span className="max-w-[260px] text-[16px] font-bold leading-snug text-paper/40 lg:max-w-none lg:text-[15px]">
              Учебные и научные лаборатории
            </span>
            <h1 className="font-display text-[30px] leading-tight sm:text-[38px] lg:text-[48px]">
              {/* На мобильном подсветка уходит на отдельную строку, как в макете */}
              <span className="block lg:inline">Лаборатория </span>
              <span className="box-decoration-clone rounded-[10px] bg-primary px-2 text-white">
                кафедры ИУ-3
              </span>
            </h1>
            <p className="max-w-[520px] text-[16px] leading-relaxed text-paper/70 lg:text-[18px]">
              Студенты работают с микропроцессорными системами, сетевым оборудованием,
              электроникой, ПЛИС и интеллектуальными интерфейсами. Здесь теория
              превращается в реальные инженерные проекты
            </p>
            {/* На мобильном 3D-осциллограф идёт между текстом и кнопкой (как в макете) */}
            <div className="relative lg:hidden">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 55%, rgba(42,99,246,0.45) 0%, rgba(42,99,246,0.18) 36%, transparent 64%)",
                }}
                aria-hidden
              />
              <img
                src="/images/labs/hero-3d.webp"
                width={900}
                height={881}
                alt="Осциллограф — оборудование лаборатории"
                fetchPriority="high"
                className="relative mx-auto w-[86%] object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.5)]"
              />
            </div>
            <a
              href="#labs"
              className="inline-flex h-[64px] w-full items-center justify-center rounded-[16px] bg-primary px-8 text-[17px] font-bold text-white transition-colors hover:bg-primary-hover lg:h-[60px] lg:w-auto lg:self-start"
            >
              Смотреть лаборатории
            </a>
          </div>
          {/* 3D-осциллограф на мягком синем свечении */}
          <div className="relative hidden items-center justify-center lg:flex">
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 62% 60%, rgba(42,99,246,0.55) 0%, rgba(42,99,246,0.22) 34%, transparent 62%)",
              }}
              aria-hidden
            />
            <img
              src="/images/labs/hero-3d.webp"
              width={900}
              height={881}
              alt="Осциллограф — оборудование лаборатории"
              fetchPriority="high"
              className="relative w-[92%] object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.5)]"
            />
          </div>
        </Container>
      </section>

      <Container>
        {/* Статистика — белые карточки, наезжающие на нижний край героя */}
        <div className="relative z-10 mt-8 grid gap-5 sm:grid-cols-3 lg:-mt-20">
          {STATS.map((s, i) => (
            <div
              key={i}
              className="flex flex-col gap-6 rounded-card bg-white p-7 shadow-[0_24px_60px_-26px_rgba(26,26,31,0.45)] lg:min-h-[200px]"
            >
              <span className="font-display text-[46px] leading-none text-ink lg:text-[56px]">
                {s.value}
              </span>
              <span className="mt-auto text-[15px] leading-snug text-ink/55">{s.text}</span>
            </div>
          ))}
        </div>

        {/* Учебные и научные лаборатории */}
        <section id="labs" className="mt-16 scroll-mt-28">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
              Учебные и научные лаборатории
            </h2>
            <p className="text-[15px] leading-relaxed text-ink/60">
              Каждая лаборатория закрывает своё направление: от микропроцессорной техники
              и сетей до цифровых устройств, электроники и интеллектуальных интерфейсов.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {LAB_CARDS.map((lab) => (
              <div
                key={lab.title}
                className={`flex flex-col gap-5 rounded-card p-7 ${
                  lab.dark ? "bg-ink text-paper" : "border border-ink/10 bg-white text-ink"
                }`}
              >
                <h3 className="font-display text-[20px]">{lab.title}</h3>
                <p className={`text-[15px] leading-snug ${lab.dark ? "text-paper/65" : "text-ink/55"}`}>
                  {lab.desc}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  {lab.tags.map((t) => (
                    <span
                      key={t}
                      className={`rounded-full px-4 py-1.5 text-[14px] font-medium ${
                        lab.dark ? "bg-[#2b2b31] text-paper/85" : "bg-gray text-ink/70"
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

      </Container>

      {/* Чему здесь учатся — тёмная секция во всю ширину */}
      <section className="mt-16 bg-ink py-12 text-paper lg:py-16">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Чему здесь учатся</h2>
            <p className="text-[15px] leading-relaxed text-paper/55">
              Лаборатории дают практику в тех областях, которые лежат в основе современных
              информационных и телекоммуникационных систем.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LEARN_ITEMS.map((item) => (
              <div key={item.title} className="flex items-center gap-4 rounded-card bg-white p-5">
                <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gray">
                  <img
                    src={`/images/labs/learn/${item.icon}.webp`}
                    alt=""
                    className="size-11 object-contain"
                    loading="lazy"
                  />
                </span>
                <span className="text-[16px] font-medium leading-snug text-ink">{item.title}</span>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container>
        {/* Подробнее о лабораториях — светлая секция, как в макете */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
            Подробнее о лабораториях
          </h2>

          <div className="mt-10 flex flex-col gap-5">
            {LAB_DETAILS.map((lab) => (
              <article key={lab.slug} className="grid min-w-0 gap-5 lg:grid-cols-[280px_1fr]">
                {/* Левая часть: тёмная карточка с названием и 3D-иконкой
                    (на мобильном — в строку, как в макете) */}
                <div className="flex items-center gap-4 rounded-card bg-ink p-5 text-paper lg:flex-col lg:items-stretch lg:gap-5 lg:p-6">
                  <h3 className="font-display min-w-0 flex-1 hyphens-auto break-words text-[18px] leading-snug lg:text-[20px]" lang="ru">
                    {lab.title}
                  </h3>
                  <div className="flex size-[124px] shrink-0 items-center justify-center overflow-hidden rounded-card bg-white lg:size-auto lg:aspect-square lg:w-full">
                    <img
                      src={`/images/labs/detail/${lab.slug}.webp`}
                      alt=""
                      className="size-[78%] object-contain"
                      loading="lazy"
                    />
                  </div>
                </div>

                {/* Правая часть: светлая карточка с белыми вложенными блоками */}
                <div className="flex flex-col gap-4 rounded-card bg-paper p-4 lg:p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {lab.cols.map((col) => (
                      <div key={col.heading} className="rounded-card bg-white p-5">
                        <h4 className="font-display text-[16px] text-ink">{col.heading}</h4>
                        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-snug text-ink/55">
                          {col.lines.map((l) => (
                            <li key={l}>{l}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-card bg-white p-5">
                    <h4 className="font-display text-[16px] text-primary">{lab.bottom.heading}</h4>
                    <p className="mt-2 text-[15px] leading-snug text-ink/70">{lab.bottom.text}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Партнёры и технологии */}
        <section className="mt-16">
          <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Партнёры и технологии</h2>
          <div className="mt-8 grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {PARTNERS.map((p) => (
              <div
                key={p}
                className="flex aspect-[166/146] items-center justify-center rounded-card border border-ink/8 bg-white p-5"
              >
                <img
                  src={`/images/labs/partners/${p}.webp`}
                  alt=""
                  className="max-h-full w-full object-contain"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="relative mt-16 grid gap-8 overflow-hidden rounded-card bg-paper p-8 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
          <div className="flex flex-col gap-6">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
              От учебной задачи до реального устройства
            </h2>
            <p className="text-[16px] leading-relaxed text-ink/65 lg:text-[18px]">
              На базе лабораторий студенты выполняют курсовые, дипломные и 
              научно-исследовательские проекты: проектируют электронные устройства,
              работают с сетевой инфраструктурой, цифровыми системами и интеллектуальными
              интерфейсами.
            </p>
            <Button href="/directions" variant="primary" className="self-start">
              Выбрать направление
              <ArrowUpRight className="size-5" />
            </Button>
          </div>
          <div className="relative hidden items-center justify-center lg:flex">
            <img
              src="/images/labs/cta-3d.webp"
              alt=""
              aria-hidden
              className="w-[80%] object-contain"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
