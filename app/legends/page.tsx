import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { Container } from "../components/Container";
import { LEGENDS } from "@/lib/pages";
import { LegendPhoto } from "./LegendPhoto";

export const metadata: Metadata = {
  title: "Легенды кафедры",
  description:
    "Легенды кафедры ИУ-3 МГТУ им. Н.Э. Баумана — люди, благодаря которым кафедра стала такой, какой её знают студенты и выпускники.",
};

/* ─────────── Hero-коллаж ───────────

   Макет собран абсолютным позиционированием на холсте 1440×888.
   Чтобы композиция сохранялась на любой ширине, десктопная версия свёрстана
   в процентах от этого холста (значения = координата макета / 1440 или / 888).
   На мобильном раскладка перестраивается в поток — см. ниже. */

type Square = { l: number; t: number; s: number };

// Синие квадраты-акценты: left/top/size в процентах холста 1440×888
const SQUARES: Square[] = [
  { l: 0, t: 0, s: 10.98 },
  { l: 89.02, t: 82.2, s: 10.98 },
  { l: 10.98, t: 17.8, s: 9.27 },
  { l: 44.12, t: 6.15, s: 9.27 },
  { l: 57.37, t: 58.71, s: 9.27 },
  { l: 48.09, t: 73.75, s: 9.27 },
  { l: 10.98, t: 42.48, s: 20.01 },
  { l: 66.64, t: 13.67, s: 27.78 },
  { l: 30.99, t: 21.18, s: 13.13 },
];

// Мелкие квадратики-«пиксели»
const DOTS: Square[] = [
  { l: 37.56, t: 66.03, s: 1.4 },
  { l: 87.87, t: 80.18, s: 1.4 },
  { l: 37.56, t: 91.1, s: 1.4 },
  { l: 58.97, t: 68.3, s: 1.4 },
  { l: 56.28, t: 56.96, s: 1.08 },
  { l: 55.2, t: 55.21, s: 1.08 },
  { l: 44.12, t: 42.48, s: 1.08 },
  { l: 29.91, t: 19.44, s: 1.08 },
  { l: 64.4, t: 16.6, s: 0.96 },
  { l: 53.4, t: 21.02, s: 1.08 },
  { l: 94.42, t: 11.5, s: 1.34 },
  { l: 96.72, t: 44.45, s: 1.08 },
  { l: 12.59, t: 2.91, s: 0.9 },
  { l: 24.41, t: 67.17, s: 1.4 },
  { l: 9.36, t: 74.94, s: 1.61 },
];

// Портреты коллажа: рамка (синий квадрат) и фото, вылезающее за её верхний край
type Portrait = {
  src: string;
  alt: string;
  /** синяя рамка: left/top/width/height в % холста */
  box: { l: number; t: number; w: number; h: number };
  /** фото: рамка из макета (left/top/width/height в % холста); кадрируется по верху */
  img: { l: number; t: number; w: number; h: number };
};

const PORTRAITS: Portrait[] = [
  {
    src: "/images/legends/hero-devyatkov.webp",
    alt: "Девятков Владимир Валентинович",
    box: { l: 66.64, t: 13.67, w: 27.78, h: 45.04 },
    img: { l: 66.64, t: 3.97, w: 27.77, h: 54.74 },
  },
  {
    src: "/images/legends/hero-selikhov.webp",
    alt: "Селихов Юрий Родионович",
    box: { l: 10.98, t: 42.48, w: 20.01, h: 32.45 },
    img: { l: 10.98, t: 35.49, w: 20.01, h: 39.45 },
  },
  {
    src: "/images/legends/hero-pavlov.webp",
    alt: "Павлов Юрий Николаевич",
    box: { l: 30.99, t: 21.18, w: 13.13, h: 21.29 },
    img: { l: 30.99, t: 16.6, w: 13.13, h: 25.88 },
  },
  {
    src: "/images/legends/hero-boevkin.webp",
    alt: "Боевкин Виктор Иванович",
    box: { l: 10.98, t: 17.8, w: 9.27, h: 15.04 },
    img: { l: 10.98, t: 14.56, w: 9.27, h: 18.28 },
  },
  {
    src: "/images/legends/hero-samokhin.webp",
    alt: "Самохин Валерий Павлович",
    box: { l: 44.12, t: 6.15, w: 9.27, h: 15.04 },
    img: { l: 44.12, t: 2.91, w: 9.27, h: 18.28 },
  },
  {
    src: "/images/legends/hero-young.webp",
    alt: "Преподаватель кафедры ИУ-3",
    box: { l: 57.37, t: 58.71, w: 9.27, h: 15.04 },
    img: { l: 57.37, t: 55.21, w: 9.27, h: 18.28 },
  },
];

function HeroCollage() {
  return (
    <section>
      {/* Десктоп: точная композиция макета на холсте 1440×888 */}
      {/* @container — чтобы cqw-размеры считались от ширины холста:
          вся типографика коллажа масштабируется вместе с ним, как в макете */}
      <div className="@container relative hidden aspect-[1440/888] w-full overflow-hidden lg:block">
        {[...SQUARES, ...DOTS].map((sq, i) => (
          <span
            key={i}
            className="absolute bg-primary"
            style={{
              left: `${sq.l}%`,
              top: `${(sq.s * 1440) / 888 > 0 ? sq.t : sq.t}%`,
              width: `${sq.s}%`,
              aspectRatio: "1 / 1",
            }}
            aria-hidden
          />
        ))}

        {/* «Легенды» лежит ПОД портретами: в макете фото перекрывают слово,
            поэтому оно идёт в разметке раньше них */}
        <p className="font-display absolute left-[2.9%] top-[31.34%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          Легенды
        </p>

        {PORTRAITS.map((p) => (
          <img
            key={p.src}
            src={p.src}
            alt={p.alt}
            loading={p.box.w > 20 ? undefined : "lazy"}
            fetchPriority={p.box.w > 20 ? "high" : undefined}
            /* В макете фото вписано в рамку целиком (object-fill): при object-cover
               портрет увеличивается на четверть и срезается по краям */
            className="absolute object-fill"
            style={{
              left: `${p.img.l}%`,
              top: `${p.img.t}%`,
              width: `${p.img.w}%`,
              height: `${p.img.h}%`,
            }}
          />
        ))}

        {/* Крупный заголовок-коллаж */}
        <p className="font-display absolute left-[47.29%] top-[27.11%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          те
        </p>
        <p className="font-display absolute left-[47.94%] top-[35.89%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          Кто
        </p>
        <p className="font-display absolute left-[32.23%] top-[44.94%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          Создавал
        </p>
        <p className="font-display absolute left-[32.26%] top-[53.73%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          ИУ-3
        </p>
        <p className="font-display absolute left-[64.4%] top-[73.41%] text-[4.17cqw] uppercase leading-[1.3] text-primary">
          кафедры
        </p>

        {/* Подписи к портретам */}
        <div className="absolute left-[71.81%] top-[59.87%] w-[20.1%] text-center text-ink">
          <p className="font-display text-[1.39cqw] leading-[1.3]">
            Девятков Владимир Валентинович
          </p>
          <p className="mt-[0.7cqw] text-[1.39cqw] leading-[1.2]">
            Профессор, доктор технических наук
          </p>
        </div>
        <div className="absolute left-[10.98%] top-[76.34%] w-[20%] text-center text-ink">
          <p className="font-display text-[1.39cqw] leading-[1.3]">Селихов Юрий Родионович</p>
          <p className="mt-[0.7cqw] text-[1.39cqw] leading-[1.2]">Доцент</p>
        </div>

        <p className="absolute left-[21.5%] top-[17.8%] w-[5.89%] text-[1.39cqw] leading-[1.2] text-ink">
          научная школа
        </p>
        <p className="absolute left-[54.33%] top-[6.09%] w-[9.29%] text-[1.39cqw] leading-[1.2] text-ink">
          образование и наука
        </p>
        <p className="absolute left-[64.4%] top-[83.19%] w-[21.92%] text-[1.39cqw] leading-[1.2] text-ink">
          Люди, благодаря которым кафедра стала такой, какой ее знают студенты
          и выпускники
        </p>
      </div>

      {/* Мобильный: тот же коллаж, собранный в поток */}
      <div className="relative overflow-hidden px-5 pb-10 pt-16 lg:hidden">
        <span className="absolute left-0 top-0 size-[48px] bg-primary" aria-hidden />
        <span className="absolute -right-6 bottom-0 size-[72px] bg-primary" aria-hidden />
        <span className="absolute right-6 top-8 size-[14px] bg-primary" aria-hidden />
        <span className="absolute left-6 bottom-44 size-[12px] bg-primary" aria-hidden />

        <h1 className="font-display relative z-10 text-[32px] uppercase leading-[1.15] text-primary sm:text-[46px] md:text-[56px]">
          Легенды
          <span className="block">те кто</span>
          <span className="block">создавал</span>
          <span className="block">ИУ-3</span>
        </h1>

        <div className="relative mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
          {PORTRAITS.slice(0, 4).map((p) => (
            <div key={p.src} className="relative">
              <span
                className="absolute inset-x-0 bottom-0 top-[18%] bg-primary"
                aria-hidden
              />
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                className="relative aspect-[3/4] w-full object-cover object-bottom"
              />
            </div>
          ))}
        </div>

        <p className="relative z-10 mt-8 max-w-[300px] text-[16px] leading-relaxed text-ink sm:max-w-[460px] sm:text-[18px]">
          Люди, благодаря которым кафедра стала такой, какой её знают студенты
          и выпускники
        </p>
      </div>
    </section>
  );
}

/** Карточка легенды: золотой «медальон» с фото, лентой и подписью. */
function LegendCard({
  legend,
  featured = false,
}: {
  legend: (typeof LEGENDS)[number];
  featured?: boolean;
}) {
  return (
    <Link
      href={`/legends/${legend.slug}`}
      className={`group flex flex-col gap-3 rounded-[24px] p-3 transition active:scale-[0.98] sm:gap-4 sm:rounded-[34px] sm:p-5 ${
        featured
          ? "bg-primary text-white hover:bg-primary-hover"
          : "bg-paper text-ink hover:bg-[#eef0f4]"
      }`}
    >
      {/* Медальон: золотой фон с диагональными лучами + вырезанное фото */}
      <div
        className="relative aspect-[265/215] w-full overflow-hidden rounded-[16px] rounded-br-[20px]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(119deg, rgba(181,143,72,0.55) 0 10px, rgba(181,143,72,0) 10px 46px), linear-gradient(171deg, #e8c27b 9%, #b58f48 97%)",
        }}
      >
        <LegendPhoto legend={legend} />
        {/* Лента «Легенда» */}
        {/* Лента: 52% ширины медальона и 16% высоты — пропорции макета (137,5×34 из 265×215).
            Стоит сверху: там у портретов пустое поле, снизу она перекрывала плечи. */}
        <div className="absolute left-0 top-0 h-[16%] w-[52%]">
          <img
            src="/images/legends/ribbon.webp"
            alt=""
            aria-hidden
            className="absolute inset-0 size-full rounded-tl-[16px] object-fill"
          />
          <span className="font-display absolute inset-y-0 left-[12%] flex items-center text-[10px] text-ink sm:text-[12px] lg:text-[14px]">
            Легенда
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p className={`text-[13px] leading-snug sm:text-[16px] ${featured ? "text-white/90" : "text-ink/70"}`}>
          {legend.role}
        </p>
        <p className="font-display flex items-start justify-between gap-2 text-[14px] leading-[1.3] sm:text-[18px]">
          {legend.name}
          <ArrowUpRight
            className={`mt-0.5 size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:size-5 ${
              featured ? "text-white" : "text-primary"
            }`}
          />
        </p>
      </div>
    </Link>
  );
}

export default function LegendsPage() {
  return (
    <div className="bg-gray pb-16 lg:pb-24">
      <HeroCollage />

      <Container className="pt-12 lg:pt-20">
        <h2 className="font-display text-[30px] leading-tight sm:text-[40px] lg:text-[52px]">
          Легенды
        </h2>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-12 lg:grid-cols-4 lg:gap-5">
          {LEGENDS.map((legend, i) => (
            <LegendCard key={`${legend.name}-${i}`} legend={legend} featured={i === 0} />
          ))}
        </div>
      </Container>
    </div>
  );
}
