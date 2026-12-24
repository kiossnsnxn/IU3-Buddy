import { Container } from "../Container";
import { SectionHeading } from "../SectionHeading";
import { STATS } from "@/lib/content";

// Белая карточка с тонкой голубой рамкой — как в макете
const cardCls = "rounded-card border border-[#cfdfff] bg-white";

export function Stats() {
  return (
    <section className="py-12 lg:py-16">
      <Container>
        <SectionHeading>Цифры, которыми мы гордимся</SectionHeading>

        <div className="mt-10 grid gap-5 lg:grid-cols-3 lg:grid-rows-2">
          {/* 60 — высокая карточка со статуёй (на мобильном идёт после 75%,
              иллюстрация выступает за верхний край карточки, как в макете) */}
          <div className={`${cardCls} order-2 flex min-h-[360px] flex-col justify-between p-7 lg:order-none lg:row-span-2 lg:min-h-[480px]`}>
            <img
              src="/images/stats-statue.webp"
              alt=""
              /* Мобильный макет 2686:9574: картинка 260×287 при карточке 358 —
                 это 73% ширины, правым краем в 16px от края карточки */
              className="pointer-events-none -mr-2.5 -mt-28 w-[85%] self-end lg:mr-0 lg:mt-0 lg:w-full lg:self-center"
              loading="lazy"
            />
            <div>
              <span className="font-display block text-[56px] leading-none lg:text-[64px]">
                {STATS[0].value}
              </span>
              <p className="mt-4 text-[17px] leading-[1.2] text-muted lg:text-[20px]">
                {STATS[0].text}
              </p>
            </div>
          </div>

          {/* 75% — высокая карточка с аватарами выпускников */}
          <div className={`${cardCls} order-1 flex min-h-[360px] flex-col justify-between p-7 lg:order-none lg:row-span-2 lg:min-h-[480px]`}>
            <img
              src="/images/stats-avatars.webp"
              alt="Выпускники кафедры ИУ-3"
              className="h-[68px] w-auto self-start"
              loading="lazy"
            />
            <div>
              <span className="font-display block text-[56px] leading-none lg:text-[72px]">
                {STATS[1].value}
              </span>
              <p className="mt-4 text-[17px] leading-[1.2] text-muted lg:text-[20px]">
                {STATS[1].text}
              </p>
            </div>
          </div>

          {/* 100+ */}
          <div className={`${cardCls} order-3 flex flex-col justify-center gap-4 p-7 lg:order-none`}>
            <span className="font-display block text-[52px] leading-none lg:text-[56px]">
              {STATS[2].value}
            </span>
            <p className="text-[17px] leading-[1.2] text-muted lg:text-[20px]">
              {STATS[2].text}
            </p>
          </div>

          {/* 54 */}
          <div className={`${cardCls} order-4 flex flex-col justify-center gap-4 p-7 lg:order-none`}>
            <span className="font-display block text-[52px] leading-none lg:text-[56px]">
              {STATS[3].value}
            </span>
            <p className="text-[17px] leading-[1.2] text-muted lg:text-[20px]">
              {STATS[3].text}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
