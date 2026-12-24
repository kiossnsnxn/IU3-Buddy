import Link from "next/link";
import { Container } from "../Container";

type DirCardData = {
  title: string;
  level: string;
  duration: string;
  href: string;
};

// Порядок как в макете: средняя карточка (index 1) наложена на статую и повёрнута.
const CARDS: DirCardData[] = [
  { title: "Информационные системы и технологии", level: "Бакалавриат", duration: "4 года", href: "/bachelor" },
  { title: "Технологии разработки цифровых платформ", level: "Магистратура", duration: "2 года", href: "/master" },
  { title: "Технологии разработки компьютерных игр» (GameDev)", level: "Магистратура", duration: "2 года", href: "/gamedev" },
  { title: "Научная подготовка", level: "Аспирантура", duration: "3 года", href: "/aspirantura" },
];

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-[#2b2b31] px-4 py-2 text-[14px] font-medium text-paper">
      {children}
    </span>
  );
}

function DirCard({
  card,
  className = "",
  style,
}: {
  card: DirCardData;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Link
      href={card.href}
      style={style}
      className={`flex min-h-[330px] flex-col justify-between rounded-[26px] bg-ink p-6 text-paper transition-colors hover:bg-[#202026] lg:min-h-[382px] ${className}`}
    >
      <h3 className="font-display max-w-[92%] text-[18px] leading-snug lg:text-[20px]">{card.title}</h3>
      {/* В макете ряд плашек прижат к правому краю карточки (2686:9405, 2686:9414) */}
      <div className="flex flex-wrap justify-end gap-2">
        <Pill>{card.level}</Pill>
        <Pill>{card.duration}</Pill>
      </div>
    </Link>
  );
}

export function Directions() {
  return (
    <section className="py-14 lg:pb-10 lg:pt-20">
      <Container>
        <h2 className="font-display relative z-10 max-w-[420px] text-[26px] leading-tight sm:text-[30px] lg:text-[40px]">
          Основные направления
        </h2>

        {/* ── Desktop: композиция со статуей по центру ──
            Геометрия снята с макета (frame 2686:9401, контейнер 1280):
            ряд карточек — на 268px ниже верха заголовка, статуя 403×455 начинается
            на 249px выше карточек, наклонённая карточка того же размера, что и прямые, с поворотом +11° смещена вниз на 77px.
            Горизонталь снята с рендера макета, а не из метаданных: для повёрнутого
            узла Figma отдаёт бокс, который не совпадает с видимым — по нему карточка
            наезжала на третью. По рендеру правый край бокса приходится на 728px
            при старте третьей карточки в 739px. */}
        <div className="relative mt-[168px] hidden lg:block" style={{ minHeight: 441 }}>
          {/* Статуя позади карточек: голова поднимается вровень с заголовком */}
          <img
            src="/images/directions-statue.webp"
            alt="3D-скульптура кафедры ИУ-3"
            width={806}
            height={910}
            className="pointer-events-none absolute left-[35.44%] top-[-249px] z-0 w-[403px] -translate-x-1/2 select-none"
          />

          {/* Карточки 1, 3, 4 в сетке (2-я колонка пустая под статую) */}
          <div className="grid grid-cols-4 items-start gap-[38px]">
            <DirCard card={CARDS[0]} className="relative z-10" />
            <div aria-hidden />
            <DirCard card={CARDS[2]} className="relative z-10" />
            <DirCard card={CARDS[3]} className="relative z-10" />
          </div>

          {/* Средняя карточка — поверх статуи, повёрнута */}
          <DirCard
            card={CARDS[1]}
            className="absolute top-[24px] z-20 w-[calc((100%-114px)/4)] origin-center lg:min-h-[382px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
            style={{ left: "36.58%", transform: "translateX(-50%) rotate(11deg)" }}
          />
        </div>

        {/* ── Mobile / планшет: статуя сверху, карточки — горизонтальная карусель,
            первая под наклоном поверх статуи (как в макете) ── */}
        <div className="relative mt-8 lg:hidden">
          {/* Статуя — фоном за карточками (картинка с прозрачным фоном) */}
          <img
            src="/images/directions-statue.webp"
            alt="3D-скульптура кафедры ИУ-3"
            width={806}
            height={910}
            className="pointer-events-none absolute left-1/2 top-0 w-[280px] -translate-x-1/2 select-none"
          />
          {/* Лента карточек. Вертикальные отступы дают место повороту и тени,
              иначе край scroll-контейнера срезает углы наклонённой карточки. */}
          <div className="relative -mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-8 pt-[190px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CARDS.map((card, i) => (
              <DirCard
                key={i}
                card={card}
                className={`w-[78%] min-w-[250px] shrink-0 snap-center sm:w-[320px] ${
                  i === 0 ? "-rotate-2 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.45)]" : ""
                }`}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
