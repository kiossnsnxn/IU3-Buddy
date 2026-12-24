import { Container } from "../Container";
import { SectionHeading } from "../SectionHeading";

// Логотипы компаний из макета. Порядок: Сбер первый, Альфа-Банк последний.
// big — для широких словесных лого (Сбер), чтобы они смотрелись крупнее на плитке.
const LOGOS: { src: string; alt: string; big?: boolean }[] = [
  { src: "/images/companies/9.webp", alt: "Сбер", big: true },
  { src: "/images/companies/2.webp", alt: "Ozon" },
  { src: "/images/companies/3.webp", alt: "Газпром" },
  { src: "/images/companies/4.webp", alt: "КРОК" },
  { src: "/images/companies/5.webp", alt: "Wildberries" },
  { src: "/images/companies/6.webp", alt: "VK" },
  { src: "/images/companies/7.webp", alt: "Яндекс" },
  { src: "/images/companies/8.webp", alt: "Тинькофф" },
  { src: "/images/companies/1.webp", alt: "Альфа-Банк" },
];

export function Companies() {
  return (
    <section className="bg-ink py-14 text-paper lg:py-20">
      <Container>
        <SectionHeading light>
          Компании, в которых работают наши выпускники
        </SectionHeading>

      </Container>

      {/* Бесконечная лента логотипов во всю ширину экрана: набор продублирован,
          дорожка едет на -50% и цикл замыкается без рывка. */}
      <div className="marquee mt-10 overflow-hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* без внешних отступов: ширина дорожки = 2 × (плитка + отступ),
              поэтому сдвиг на -50% совпадает ровно с одним набором */}
        <div className="marquee-track flex w-max">
          {[...LOGOS, ...LOGOS].map((logo, i) => (
            <div
              key={`${logo.src}-${i}`}
              aria-hidden={i >= LOGOS.length}
              /* Макет: плитка 146×146 с зазором 16, логотип внутри 113×113 —
                 одинаково на мобильном и на десктопе (2686:9350 и 2686:9683) */
              className={`mr-4 flex size-[146px] shrink-0 items-center justify-center rounded-[26px] bg-[#2b2b31] ${
                logo.big ? "p-2" : "p-[16.5px]"
              }`}
            >
              <img
                src={logo.src}
                alt={i < LOGOS.length ? `Логотип «${logo.alt}»` : ""}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
