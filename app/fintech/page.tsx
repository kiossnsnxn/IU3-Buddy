import type { Metadata } from "next";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/ui/Button";
import { PRIEM_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Финтех: цифровизация финансовых продуктов и услуг",
  description:
    "Программа двух дипломов МГТУ им. Н.Э. Баумана и Финансового университета: 09.03.02 «Информационные системы и технологии» и 38.03.01 «Экономика». Финтех-продукты, платежи, данные и безопасность.",
};

const STATS = [
  { label: "Срок обучения", value: "4 года", card: "white" },
  { label: "Форма", value: "Очная", card: "plain" },
  { label: "Дипломов", value: "2", card: "blue" },
  { label: "Кампуса", value: "2", card: "white" },
];

const PILLARS = [
  {
    code: "engineering",
    title: "Инженерия",
    text: "Инженерная школа МГТУ: алгоритмы, базы данных, проектирование и разработка ПО.",
  },
  {
    code: "finance",
    title: "Финансы",
    text: "Финансовая школа Финуниверситета: экономика, банковский сектор, платежи и рынки.",
  },
  {
    code: "product",
    title: "Продукт",
    text: "Финтех-продукт целиком: от бизнес-процесса организации до работающего сервиса.",
  },
  {
    code: "industry",
    title: "Индустрия",
    text: "Работодатели финансовой и ИТ-отрасли участвуют в обучении и берут на практику.",
  },
];

const JOURNEY = [
  {
    level: "1 курс",
    title: "Инженерная база",
    text: "Алгоритмы и структуры данных, базы данных, основы экономики и финансов.",
  },
  {
    level: "2 курс",
    title: "Системы и данные",
    text: "Проектирование ПО, моделирование информационных систем, технологии машинного обучения.",
  },
  {
    level: "3 курс",
    title: "Финтех-продукт",
    text: "Проектный практикум по созданию финтех-продукта, платежи, цифровизация банковского сектора.",
  },
  {
    level: "Выпуск",
    title: "Два диплома",
    text: "Исследование инновационных решений в финтехе и защита ВКР — сразу в двух университетах.",
    boss: true,
  },
];

/** Учебные дисциплины программы (по описанию программы на fa.ru). */
const COURSES = {
  it: [
    "Алгоритмы и структуры данных",
    "Проектирование программного обеспечения",
    "Базы данных",
    "Технологии машинного обучения",
    "Моделирование информационных систем",
    "Основы информационной безопасности",
    "Обработка и распознавание биометрической информации",
    "Разработка мультисервисных приложений для мобильных ОС",
    "Автоматизация развёртывания и эксплуатации ПО",
    "Технология командной разработки ПО",
  ],
  fin: [
    "Информационные технологии в цифровой экономике",
    "Архитектура организации и финансовых экосистем",
    "Проектный практикум по созданию и управлению финтех-продуктом",
    "Практикум по разработке и оптимизации бизнес-процессов финансовой организации",
    "Управление финтех-проектами",
    "Цифровой бизнес",
    "Инновации в платежах",
    "Цифровизация банковского сектора",
    "Финансовые технологии в государственном секторе",
    "Исследование инновационных решений в сфере финансовых технологий",
  ],
};

/** Организации, где студенты проходят практику с последующим трудоустройством. */
const PARTNERS = [
  "Банк России",
  "Министерство финансов РФ",
  "Федеральное казначейство",
  "Московская биржа",
  "Банк ВТБ",
  "Яндекс",
  "ВКонтакте",
];

const ROLES = [
  { name: "Финтех-аналитик" },
  { name: "Product Owner финтех-продукта", blue: true },
  { name: "Backend-разработчик" },
  { name: "Data Scientist", blue: true },
  { name: "Инженер по данным" },
  { name: "Разработчик платёжных сервисов" },
  { name: "Бизнес-аналитик" },
  { name: "Специалист по информационной безопасности", blue: true },
  { name: "ML-инженер" },
  { name: "Архитектор финансовых систем" },
];

const ADMISSION = [
  { label: "Направления", value: "09.03.02 и 38.03.01" },
  { label: "Университеты", value: "МГТУ и Финуниверситет" },
  { label: "Дипломы", value: "Два равнозначных", accent: true },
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

export default function FintechPage() {
  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>
        <BackLink label="назад" href="/directions" />

        {/* Hero — синяя карточка; на мобильном 3D-иллюстрация выступает над ней */}
        <div className="relative mt-24 overflow-visible rounded-card bg-primary p-7 text-white lg:mt-6 lg:overflow-hidden lg:p-14">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <img
              src="/images/fintech/hero.webp"
              width={900}
              height={900}
              alt="3D-иллюстрация: ноутбук с финансовым графиком и банковская карта"
              fetchPriority="high"
              className="pointer-events-none -mt-28 mb-2 w-full max-w-[330px] self-center object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.35)] lg:hidden"
            />
            <div className="flex flex-col gap-6">
              <span className="text-[14px] uppercase tracking-wide text-white/70">
                Бакалавриат · программа двух дипломов
              </span>
              <h1 className="font-display text-[30px] leading-[1.05] sm:text-[46px] lg:text-[58px]">
                Финтех: цифровизация финансовых продуктов
              </h1>
              <p className="max-w-[520px] text-[16px] leading-relaxed text-white/80 lg:text-[18px]">
                Первая программа на российском рынке, которую ведут вместе МГТУ им. Н.Э. Баумана
                и Финансовый университет при Правительстве РФ. За четыре года — инженерия
                информационных систем и финансы, два диплома государственного образца.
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
                src="/images/fintech/hero.webp"
                width={900}
                height={900}
                alt=""
                aria-hidden
                className="w-full object-contain drop-shadow-[0_36px_70px_rgba(0,0,0,0.35)]"
              />
            </div>
          </div>
        </div>

        {/* Статистика — на мобильном 2 колонки, «Профиль» на всю ширину */}
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:gap-5">
          <div className="col-span-2 flex flex-col gap-6 rounded-card bg-ink p-6 text-paper lg:col-span-1 lg:min-h-[200px] lg:p-7">
            <span className="text-[14px] text-paper/45">Профиль</span>
            <span className="font-display mt-auto text-[20px] leading-snug lg:text-[22px]">
              Цифровизация финансовых продуктов и услуг
            </span>
          </div>
          {STATS.map((s) => (
            <div
              key={s.label}
              className={`flex min-h-[150px] flex-col gap-6 rounded-card p-6 lg:min-h-[200px] lg:p-7 ${
                s.card === "blue" ? "bg-primary text-white" : "border border-[#cfdfff] bg-white"
              }`}
            >
              <span className={`text-[14px] ${s.card === "blue" ? "text-white/70" : "text-ink/45"}`}>
                {s.label}
              </span>
              <span
                className={`font-display mt-auto text-[34px] leading-none lg:text-[40px] ${
                  s.card === "blue" ? "text-white" : "text-ink"
                }`}
              >
                {s.value}
              </span>
            </div>
          ))}
        </div>
      </Container>

      {/* Два университета — тёмная секция во всю ширину */}
      <section className="relative mt-16 overflow-hidden bg-ink py-12 text-paper lg:py-16">
        <Container>
          <Glow className="right-1/3 top-10 size-[480px]" />
          <Glow className="-left-16 bottom-0 size-[360px]" />
          <div className="relative">
            <span className="text-[14px] uppercase tracking-wide text-primary">
              FinTech Engineering Program
            </span>
            <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
              <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
                Две школы в одной программе: инженерия и финансы
              </h2>
              <p className="text-[15px] leading-relaxed text-paper/55 lg:pt-2">
                Финтех живёт на стыке двух миров: банковский продукт нельзя сделать без 
                инженерии, а информационную систему для финансов — без понимания рынка.
                Программа закрывает обе стороны сразу, поэтому выпускник говорит и на языке
                разработчика, и на языке бизнеса.
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((p, i) => (
                <div
                  key={p.code}
                  className="flex flex-col gap-6 rounded-card bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 ring-1 ring-white/10 lg:min-h-[300px] lg:gap-12"
                >
                  <span className="font-display flex size-12 items-center justify-center rounded-2xl bg-primary text-[20px] text-white">
                    {i + 1}
                  </span>
                  <div className="mt-auto">
                    <h3 className="font-display text-[17px] text-white">{p.title}</h3>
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

            <div className="flex flex-col gap-5">
              <div className="relative flex flex-1 flex-col overflow-hidden rounded-card bg-ink p-7 text-paper">
                <Glow className="-right-10 top-4 size-[260px]" />
                <div className="relative">
                  <h3 className="font-display text-[24px]">Платежи</h3>
                  <p className="mt-3 max-w-[230px] text-[14px] leading-snug text-paper/55">
                    Инновации в платежах, платёжные сервисы и финансовые экосистемы
                  </p>
                </div>
                <img
                  src="/images/fintech/payments.webp"
                  alt=""
                  loading="lazy"
                  className="relative mx-auto mt-7 w-[180px] object-contain"
                />
              </div>
              <div className="rounded-card border border-ink/10 bg-white p-7">
                <h3 className="font-display text-[24px] text-ink">Безопасность</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Основы информационной безопасности и биометрическая идентификация.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-card border border-ink/10 bg-white p-7 max-lg:order-2">
                <h3 className="font-display text-[24px] text-ink">Данные и ML</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Базы данных, машинное обучение и аналитика для финансовых решений.
                </p>
              </div>
              <div className="flex flex-1 flex-col rounded-card bg-primary p-7 text-white max-lg:order-3">
                <h3 className="font-display text-[24px]">Продукт</h3>
                <p className="mt-3 text-[14px] leading-snug text-white/80">
                  Управление финтех-проектами, бизнес-процессы финансовой организации.
                </p>
              </div>
              <div className="rounded-card bg-ink p-7 text-paper max-lg:order-1">
                <h3 className="font-display text-[24px]">Разработка</h3>
                <p className="mt-3 text-[14px] leading-snug text-paper/55">
                  Проектирование ПО, командная разработка и мобильные приложения.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Учебные дисциплины — два столбца */}
        <section className="mt-16">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
              Учебные дисциплины
            </h2>
            <p className="text-[15px] leading-relaxed text-ink/60">
              Половина программы — инженерные дисциплины МГТУ, половина — финансовые
              дисциплины Финуниверситета. Занятия идут параллельно в двух кампусах.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div className="rounded-card bg-white p-7 lg:p-8">
              <h3 className="font-display text-[22px] text-ink">
                Информационные системы и технологии
              </h3>
              <span className="mt-2 block text-[14px] text-ink/45">МГТУ им. Н.Э. Баумана · 09.03.02</span>
              <ol className="mt-6 flex flex-col gap-3">
                {COURSES.it.map((c, i) => (
                  <li key={c} className="flex gap-3 text-[15px] leading-snug text-ink/80">
                    <span className="font-display shrink-0 text-primary">{i + 1}</span>
                    {c}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-card bg-ink p-7 text-paper lg:p-8">
              <h3 className="font-display text-[22px]">Экономика и финансовые технологии</h3>
              <span className="mt-2 block text-[14px] text-paper/45">Финуниверситет · 38.03.01</span>
              <ol className="mt-6 flex flex-col gap-3">
                {COURSES.fin.map((c, i) => (
                  <li key={c} className="flex gap-3 text-[15px] leading-snug text-paper/75">
                    <span className="font-display shrink-0 text-primary">{i + 1}</span>
                    {c}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </Container>

      {/* Как устроено обучение — тёмная секция */}
      <section className="relative mt-16 overflow-hidden bg-ink py-12 text-paper lg:py-16">
        <Container>
          <Glow className="left-1/4 top-0 size-[460px]" />
          <Glow className="-right-10 bottom-10 size-[360px]" />
          <div className="relative">
            <span className="text-[14px] uppercase tracking-wide text-primary">Student Journey</span>
            <h2 className="font-display mt-5 text-[28px] leading-tight lg:text-[40px]">
              Четыре года и два кампуса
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
                  <h3 className="font-display mt-5 text-[20px] text-paper">{j.title}</h3>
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
            <h2 className="font-display text-[28px] leading-tight lg:text-[40px]">
              Что можно собрать
            </h2>
            <p className="text-[15px] leading-relaxed text-ink/60">
              Проектный практикум устроен вокруг настоящего финтех-продукта: от идеи
              и бизнес-процесса до работающего сервиса и его метрик.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <div className="relative flex min-h-[300px] flex-col overflow-hidden rounded-card bg-ink p-8 text-paper">
              <Glow className="bottom-0 left-1/3 size-[320px]" />
              <div className="relative max-w-[360px]">
                <h3 className="font-display text-[26px]">Финтех-сервис</h3>
                <p className="mt-4 text-[15px] leading-snug text-paper/55">
                  Мобильное приложение или веб-сервис: интерфейс, backend, интеграции
                  и метрики продукта.
                </p>
              </div>
              <img
                src="/images/fintech/analytics.webp"
                alt=""
                loading="lazy"
                className="relative mt-6 w-[230px] self-end object-contain lg:mt-auto"
              />
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-card border border-ink/10 bg-white p-7">
                <h3 className="font-display text-[24px] text-ink">Скоринг на ML</h3>
                <p className="mt-3 text-[14px] leading-snug text-ink/55">
                  Модель оценки риска на реальных данных и её встраивание в процесс.
                </p>
              </div>
              <div className="flex flex-1 flex-col rounded-card bg-primary p-7 text-white">
                <h3 className="font-display text-[24px]">Биометрия</h3>
                <p className="mt-auto pt-6 text-[14px] leading-snug text-white/80">
                  Распознавание пользователя и защита операций от мошенничества.
                </p>
              </div>
            </div>

            <div className="rounded-card bg-ink p-8 text-paper lg:col-span-2">
              <h3 className="font-display text-[26px]">Оптимизация бизнес-процесса</h3>
              <p className="mt-4 text-[15px] leading-snug text-paper/55">
                Разбор процесса финансовой организации и его перевод в цифровой контур —
                отдельный практикум программы.
              </p>
            </div>
          </div>
        </section>

        {/* Где практика */}
        <section className="mt-16">
          <div className="rounded-card bg-white p-7 lg:p-10">
            <h2 className="font-display text-[24px] leading-tight lg:text-[32px]">
              Практика и трудоустройство
            </h2>
            <p className="mt-4 max-w-[720px] text-[15px] leading-relaxed text-ink/60">
              Работодатели финансовой и ИТ-отрасли участвуют в обучении, а практику можно
              пройти с последующим трудоустройством.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {PARTNERS.map((p) => (
                <span
                  key={p}
                  className="rounded-full bg-gray px-5 py-2.5 text-[15px] text-ink"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </section>
      </Container>

      {/* После выпуска — тёмная секция во всю ширину */}
      <section className="mt-16 bg-[#131317] py-12 text-paper lg:py-20">
        <Container>
          <div className="grid gap-10 rounded-card bg-ink p-7 lg:grid-cols-[1fr_1fr] lg:items-center lg:p-12">
            <div>
              <h2 className="font-display text-[34px] leading-[1.05] lg:text-[52px]">
                Спрос на таких специалистов — один из самых высоких на рынке
              </h2>
              <p className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-paper/55">
                Выпускник одинаково уверенно работает с финансовым продуктом и с системой,
                на которой этот продукт держится, — поэтому дорога открыта и в банк,
                и в ИТ-компанию, и в государственный сектор.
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
                Хочешь делать финансовые продукты как инженер?
              </h2>
              <p className="max-w-[460px] text-[16px] leading-relaxed text-ink/65">
                Поступай на программу «Цифровизация финансовых продуктов и услуг»
                — совместный бакалавриат кафедры ИУ-3 МГТУ им. Н.Э. Баумана
                и Финансового университета при Правительстве РФ.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href={PRIEM_URL} variant="primary" external>
                  Подать документы
                </Button>
                <Button href="/docs/plan-bachelor.pdf" variant="dark" external>
                  Учебный план бакалавриата
                </Button>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {ADMISSION.map((a) => (
                <div key={a.label} className="rounded-card bg-white p-6">
                  <span className="text-[14px] text-ink/45">{a.label}</span>
                  <p
                    className={`font-display mt-2 text-[22px] ${
                      a.accent ? "text-primary" : "text-ink"
                    }`}
                  >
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
