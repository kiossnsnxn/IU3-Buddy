import { Container } from "../Container";
import { WELCOME } from "@/lib/content";

/** Подсветка слова синей плашкой (как в макете). */
function HL({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[6px] bg-primary px-2 py-0.5 text-white [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">
      {children}
    </span>
  );
}

export function Welcome() {
  return (
    <section className="py-10 lg:py-16">
      <Container>
        {/* Макет 2686:9254: карточка 1280×280, паддинги 50/34. Иллюстрация
              363×363 (2686:9287) выходит за верх и низ карточки на белый фон. */}
        <div className="relative overflow-visible rounded-card bg-gray px-7 py-9 lg:min-h-[280px] lg:px-[50px] lg:py-[34px]">
          <div className="max-w-[640px] lg:max-w-none">
            <h2 className="font-display text-[24px] max-[390px]:text-[5.1vw] [overflow-wrap:anywhere] leading-[1.3] text-ink sm:text-[28px] lg:max-w-[790px] lg:text-[34px]">
              Добро пожаловать <HL>на кафедру</HL> <HL>ИУ-3</HL> Информационные системы
              и телекоммуникации
            </h2>
            <p className="mt-6 max-w-[520px] text-[17px] leading-[1.2] text-ink lg:mt-[30px] lg:max-w-[564px] lg:text-[20px]">
              {WELCOME.text}
            </p>
          </div>

          {/* 3D-иллюстрация — крупная, выходит за верхний край карточки */}
          <img
            src="/images/code-3d.webp"
            alt=""
            /* Мобильный макет 2686:9557: картинка 260×260 при карточке 358 —
               правым краем вровень с карточкой и свисает под неё на 53px */
            className="pointer-events-none -mb-[89px] -mr-7 ml-auto mt-6 w-[86%] lg:absolute lg:-top-[75px] lg:right-[-12px] lg:m-0 lg:w-[363px] lg:translate-y-0"
            loading="lazy"
          />
        </div>
      </Container>
    </section>
  );
}
