import type { Metadata } from "next";
import { Container } from "../components/Container";

export const metadata: Metadata = {
  title: "История кафедры",
  description:
    "История кафедры ИУ-3 МГТУ им. Н.Э. Баумана: от кафедры П-7 до «Информационных систем и технологий» — этапы, люди и события.",
};

const TIMELINE = [
  { year: "1964", text: "образована кафедра «Автоматические информационные устройства»" },
  { year: "1982", text: "началась перестройка учебного процесса на базе ДВК-2" },
  { year: "1985–2003", text: "выпуск специалистов по информационно-измерительной технике и технологиям" },
  { year: "2000", text: "переход к специальности «Информационные системы и технологии»" },
];

type Stage = { period: string; title: string; text: string; tone: "dark" | "light" };
const STAGES: Stage[] = [
  { period: "1964", title: "Основание кафедры", tone: "dark", text: "На базе кафедры П-7 появилась кафедра «Автоматические информационные устройства». В том же году был введён курс «Прикладная теория информации»." },
  { period: "1965–1982", title: "Системы нового поколения", tone: "light", text: "Научная работа была связана с автоматическими и информационными системами: ориентация спутников, телеметрия, передача больших объёмов информации, измерительные системы и приборы." },
  { period: "1980–1985", title: "Период Елисеева", tone: "dark", text: "Кафедрой руководил А.С. Елисеев, лётчик-космонавт СССР, дважды Герой Советского Союза. С 1982 года началась перестройка учебного процесса." },
  { period: "1965–1982", title: "Новый профиль", tone: "light", text: "Научная работа была связана с автоматическими и информационными системами: ориентация спутников, телеметрия, передача больших объёмов информации, измерительные системы и приборы." },
];

const DIRECTIONS = [
  "информационно-измерительные процессы", "передача информации", "обработка сигналов",
  "микропроцессорные устройства", "программное обеспечение",
  "системы отображения и регистрации информации", "операционные системы",
  "информационные сети", "информационная безопасность", "цифровая обработка сигналов",
];
const SCIENCE = [
  "ориентация и навигация спутников", "многоканальные системы передачи информации",
  "телеметрические системы", "измерительные системы и приборы", "микропроцессорные системы",
  "корпоративные информационные системы", "искусственный интеллект", "нечёткая логика",
  "нейронные сети",
];

const PHOTOS = ["eliseev", "tolstousov", "ivin1", "nedashkovsky", "german", "computers", "ivin2"];

// Две работы лежат у нас в /public/docs, третья — на сайте кафедры
const PUBLICATIONS = [
  {
    title: "Самохин В.П. «У истоков мультимедиа»",
    href: "https://www.iu3.bmstu.ru/OpenCw/PublicIndex?course=im",
    external: true,
  },
  {
    title: "Морозов Н.Ф. «Штрихи к истории кафедры П7 в 70-х годах»",
    href: "/docs/history-p7-1970-shtrihi.pdf",
    external: false,
  },
  {
    title: "Морозов Н.Ф. «О первой группе кафедры П7 выпуска 1970 года»",
    href: "/docs/history-p7-1970-gruppa.pdf",
    external: false,
  },
];

export default function HistoryPage() {
  return (
    <div className="bg-gray pb-4">
      {/* ── Hero + таймлайн (тёмная секция) ── */}
      <section className="bg-ink pb-8 pt-3 text-paper lg:pb-12 lg:pt-5">
        <Container>
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="font-display text-[22px] text-paper/40 lg:text-[26px]">
                История кафедры
              </span>
              <h1 className="font-display mt-5 text-[40px] leading-[1.04] sm:text-[54px] lg:text-[64px]">
                От кафедры
                <br />
                <span className="mt-2 inline-block rounded-[14px] bg-primary px-4 pb-1 text-white ring-2 ring-[#6b93ff]">
                  П-7 к ИУ-3
                </span>
              </h1>
              <p className="mt-6 max-w-[540px] text-[16px] leading-relaxed text-paper/60 lg:text-[18px]">
                Кафедра выросла из задачи подготовки инженеров-системотехников:
                специалистов, которые умеют проектировать информационные системы,
                работать с вычислительной техникой, каналами связи, обработкой
                и хранением данных.
              </p>
            </div>
            {/* Портреты-веер */}
            <div className="relative mx-auto flex w-full max-w-[680px] items-center justify-center">
              <img
                src="/images/history/hero.webp"
                width={672}
                height={408}
                alt="Профессора кафедры ИУ-3"
                fetchPriority="high"
                className="relative w-full drop-shadow-[0_25px_55px_rgba(0,0,0,0.55)]"
              />
            </div>
          </div>

          {/* Таймлайн: на мобильном карточки в столбик с годом внутри,
              на десктопе — годы со сплошной линией и точками (как в макете) */}
          <div className="mt-10 lg:mt-12">
            {/* Мобильный */}
            <div className="flex flex-col gap-4 sm:hidden">
              {TIMELINE.map((t, i) => (
                <div key={i} className="rounded-card bg-[#202026] p-6">
                  <span className="font-display block text-[26px] leading-none text-paper">
                    {t.year}
                  </span>
                  <p className="mt-3 text-[15px] leading-snug text-paper/60">{t.text}</p>
                </div>
              ))}
            </div>

            {/* Планшет и десктоп. По макету: годы 32px серым, последний — 48px
                белым и прижат к правому краю; точки у двух последних вех белые. */}
            <div className="hidden gap-5 sm:grid sm:grid-cols-4">
              {TIMELINE.map((t, i) => {
                const last = i === TIMELINE.length - 1;
                const reached = i >= TIMELINE.length - 2;
                return (
                  <div key={i} className="flex flex-col">
                    {/* Строка годов фиксированной высоты: крупный последний год
                        не должен опускать свою колонку ниже остальных */}
                    <div
                      className={`flex h-[26px] items-end md:h-[34px] lg:h-[48px] ${
                        last ? "justify-end" : ""
                      }`}
                    >
                      <span
                        className={`font-display whitespace-nowrap leading-none ${
                          last
                            ? "text-[26px] text-paper md:text-[34px] lg:text-[48px]"
                            : "text-[20px] text-paper/35 md:text-[22px] lg:text-[32px]"
                        }`}
                      >
                        {t.year}
                      </span>
                    </div>
                    <div
                      className={`relative mb-5 mt-4 h-px bg-white/12 ${
                        last ? "w-full" : "w-[calc(100%+1.25rem)]"
                      }`}
                    >
                      <span
                        className={`absolute top-1/2 size-3 -translate-y-1/2 rounded-full ${
                          last ? "right-0" : "left-0"
                        } ${reached ? "bg-paper" : "bg-paper/35"}`}
                      />
                    </div>
                    {/* flex-1 — чтобы карточки выровнялись по высоте самой длинной, как в макете */}
                    <p className="flex-1 rounded-card bg-[#38383d] p-6 text-[14px] leading-snug text-paper/70 lg:text-[15px]">
                      {t.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </section>

      {/* ── Ключевые этапы ── */}
      <section className="py-16 lg:py-24">
        <Container>
          <h2 className="font-display text-[24px] lg:text-[32px]">Ключевые этапы</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((s, i) => (
              <div
                key={i}
                className={`flex flex-col gap-6 rounded-card p-6 lg:min-h-[400px] ${
                  s.tone === "dark" ? "bg-ink text-paper" : "bg-paper text-ink"
                }`}
              >
                <div>
                  <span
                    className={`font-display text-[24px] ${
                      s.tone === "dark" ? "text-paper" : "text-primary"
                    }`}
                  >
                    {s.period}
                  </span>
                  <h3 className="font-display mt-2 text-[17px] leading-snug">{s.title}</h3>
                </div>
                <p
                  className={`mt-auto text-[14px] leading-snug ${
                    s.tone === "dark" ? "text-paper/60" : "text-ink/55"
                  }`}
                >
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Главная идея подготовки (тёмная полоса) ── */}
      <section className="bg-ink py-16 lg:py-24">
        <Container>
          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex flex-col justify-between gap-10 rounded-card bg-primary p-8 text-white lg:p-10">
              <h2 className="font-display text-[24px] lg:text-[30px]">Главная идея подготовки</h2>
              <p className="text-[16px] leading-relaxed text-white/85">
                С самого начала выпускник кафедры задумывался не как узкий специалист,
                а как инженер-системотехник: человек, который умеет поставить задачу для 
                информационной системы, выбрать принципы работы, собрать и отладить
                систему, провести испытания, подготовить документацию и организовать
                эксплуатацию.
              </p>
            </div>
            <div className="grid gap-5">
              <div className="rounded-card bg-[#202026] p-7 text-paper">
                <h3 className="font-display text-[19px]">Практика руками</h3>
                <p className="mt-3 text-[15px] leading-snug text-paper/60">
                  Лабораторные и курсовые строились так, чтобы студент мог сам рассчитать,
                  изготовить макет, подобрать элементы схемы и отладить её.
                </p>
              </div>
              <div className="rounded-card bg-[#202026] p-7 text-paper">
                <h3 className="font-display text-[19px]">Компьютеризация</h3>
                <p className="mt-3 text-[15px] leading-snug text-paper/60">
                  С 1982 года вводились курсы по Бейсику, Паскалю, микропроцессорной технике,
                  программному обеспечению информационных систем.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Что стало основой развития ── */}
      <section className="py-16 lg:py-24">
        <Container>
          <h2 className="font-display text-[24px] lg:text-[32px]">Что стало основой развития</h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {/* Учебные направления — синяя карточка, белые теги */}
            <div className="rounded-card bg-primary p-8 text-white lg:p-10">
              <div className="flex items-center gap-3">
                <img
                  src="/images/history/gradcap.webp"
                  alt=""
                  className="size-14 shrink-0 object-contain"
                />
                <h3 className="font-display text-[20px]">Учебные направления</h3>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                {DIRECTIONS.map((t) => (
                  <span key={t} className="rounded-full bg-white px-4 py-2 text-[14px] font-medium text-ink">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Научная работа — светлая карточка, синие теги */}
            <div className="rounded-card bg-white p-8 ring-1 ring-ink/10 lg:p-10">
              <div className="flex items-center gap-3">
                <img
                  src="/images/history/microscope.webp"
                  alt=""
                  className="size-14 shrink-0 object-contain"
                />
                <h3 className="font-display text-[20px] text-ink">Научная работа</h3>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                {SCIENCE.map((t) => (
                  <span key={t} className="rounded-full bg-primary px-4 py-2 text-[14px] font-medium text-white">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Фотографии из истории ── */}
      <section className="pb-16 lg:pb-24">
        <Container>
          <h2 className="font-display text-[24px] lg:text-[32px]">Фотографии из истории</h2>
          {/* Ряд 1 — портреты, единая пропорция */}
          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            {["eliseev", "tolstousov", "ivin1", "nedashkovsky"].map((p) => (
              <div key={p} className="aspect-[11/20] overflow-hidden rounded-card">
                <img
                  src={`/images/history/${p}.webp`}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
          {/* Ряд 2 — карточки с подписями; колонки пропорциональны ширинам картинок,
              поэтому при одинаковой исходной высоте все три отрисовываются на одном уровне */}
          <div className="mt-4 grid gap-4 sm:grid-cols-[390fr_580fr_390fr]">
            <img
              src="/images/history/german.webp"
              alt="Кандидат технических наук, доцент Герман Д.Я."
              loading="lazy"
              className="w-full"
            />
            <img
              src="/images/history/computers.webp"
              alt="Первые персональные компьютеры в МВТУ появились на кафедре П7"
              loading="lazy"
              className="w-full"
            />
            <img
              src="/images/history/ivin2.webp"
              alt="Кандидат технических наук, доцент Ивин Л.Ф."
              loading="lazy"
              className="w-full"
            />
          </div>
        </Container>
      </section>

      {/* ── От измерительных систем к телекоммуникациям + публикации ── */}
      <section className="pb-14 lg:pb-20">
        <Container>
          <div className="grid gap-5 rounded-card bg-paper p-8 lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
            <div>
              <h2 className="font-display text-[24px] leading-tight lg:text-[30px]">
                От измерительных систем к телекоммуникациям
              </h2>
              <p className="mt-6 max-w-[640px] text-[16px] leading-relaxed text-ink/60 lg:text-[18px]">
                К 2000 году кафедра пришла к выводу, что учебные дисциплины, практикум
                и лабораторные работы лучше всего соответствуют направлению
                «Информационные системы и технологии» с ориентацией на 
                телекоммуникационные применения.
              </p>
            </div>
            <div>
              <h3 className="font-display text-[18px] text-ink">Публикации</h3>
              <ul className="mt-5 list-disc space-y-3 rounded-card bg-primary p-6 pl-10 text-white marker:text-white lg:p-7 lg:pl-11">
                {PUBLICATIONS.map((p) => (
                  <li key={p.title}>
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[15px] leading-snug underline decoration-white/40 underline-offset-2 hover:decoration-white"
                    >
                      {p.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
