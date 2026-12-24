import type { Metadata } from "next";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Traces } from "../components/alumni/Traces";
import { AlumniList } from "./AlumniList";
import { AlumniActions } from "./AlumniActions";
import { ALUMNI } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Выдающиеся выпускники",
  description:
    "Выпускники кафедры ИУ-3 МГТУ им. Н.Э. Баумана: где работают, чем занимаются и как складывался их путь после выпуска.",
};

/** Годы выпуска — «маркировка» на дорожке под заголовком. */
const YEARS = [...new Set(ALUMNI.map((a) => a.year).filter((y): y is number => !!y))].sort(
  (a, b) => a - b
);

export default function AlumniPage() {
  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Hero: тёмная плата, по дорожкам которой идут сигналы */}
      <section className="relative overflow-hidden bg-[#131317] pt-8 text-paper lg:pt-10">
        <Traces className="opacity-35 lg:opacity-90" />

        <Container className="relative">
          <BackLink label="назад" dark />

          <p className="mt-8 font-mono text-[13px] uppercase tracking-[0.18em] text-light-blue lg:mt-10">
            выпускники ИУ-3
          </p>

          {/* Подсветка — цельный блок: inline-block с переносом внутри даёт
              один сплошной синий прямоугольник вместо двух плашек разной
              ширины, которые смотрелись обрезанными */}
          <h1 className="font-display mt-5 max-w-[900px] text-[32px] sm:text-[46px] lg:text-[64px]">
            <span className="block leading-[1.15]">Отсюда уходят</span>
            <span className="mt-4 inline-block bg-primary px-3 py-2 leading-[1.15] text-white lg:mt-5">
              в&nbsp;большую
              <br />
              инженерию
            </span>
          </h1>

          <p className="mt-6 max-w-[620px] text-[16px] leading-relaxed text-paper/60 lg:text-[18px]">
            Разработка, наука, медиа, бизнес и ИИ. Ниже — гордость кафедры и их путь:
            от дипломного проекта до задач, которые они решают сегодня.
          </p>

          {/* Линия выпусков: годы как контакты на дорожке */}
          <div className="mt-16 lg:mt-24">
            <div className="relative flex items-center gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {YEARS.map((y, i) => (
                <div key={y} className="flex shrink-0 items-center gap-4">
                  <span className="rounded-full border border-light-blue/35 px-4 py-2 font-mono text-[14px] text-light-blue">
                    {y}
                  </span>
                  {i < YEARS.length - 1 && (
                    <span className="h-px w-10 bg-light-blue/25" aria-hidden />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="h-16 lg:h-24" />
        </Container>
      </section>

      <Container className="pt-12 lg:pt-16">
        <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">
          Кто и где сейчас
        </h2>
        <AlumniList />

        {/* Ниже — карточки вкладки «Выпускникам» из приложения */}
        <AlumniActions />
      </Container>
    </div>
  );
}
