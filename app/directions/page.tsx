import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { DIRECTION_CARDS } from "@/lib/pages";

const CARD_IMAGES = ["bachelor", "master", "aspirant"];

export const metadata: Metadata = {
  title: "Направления подготовки",
  description:
    "Направления подготовки кафедры ИУ-3: бакалавриат, магистратура, аспирантура.",
};

export default function DirectionsPage() {
  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>
        <BackLink />

        {/* Ярлык раздела — h2-стиль макета: Druk Medium 20/1.3, #aaa5b0 (2686:12239) */}
        <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:text-[20px]">
          Поступающим на ИУ-3
        </p>
        <h1 className="font-display mt-3 text-[28px] leading-tight sm:text-[34px] lg:text-[40px]">
          Выберите направление
        </h1>

        {/* Замер мобильного макета 2686:12240: иллюстрация выходит за верх
            карточки на 46px при зазоре между карточками 66px — поэтому она
            не достаёт до предыдущего блока. На десктопе вынос больше. */}
        <div className="mt-14 grid gap-[66px] lg:mt-32 lg:grid-cols-3 lg:gap-6">
          {DIRECTION_CARDS.map((card, i) => (
            <div
              key={i}
              className="flex flex-col rounded-card bg-ink p-6 text-paper lg:p-7"
            >
              <img
                src={`/images/directions/${CARD_IMAGES[i]}.webp`}
                alt=""
                className="-mt-[70px] mb-4 h-[220px] w-auto self-center object-contain lg:-mt-28 lg:h-[250px]"
                loading="lazy"
              />
              <h2 className="font-display text-[24px] leading-[1.3]">{card.level}</h2>
              <p className="mb-7 mt-3 text-[17px] leading-[1.2] text-paper lg:text-[20px]">{card.text}</p>
              <Link
                href={card.href}
                className="font-display mt-auto flex h-[60px] items-center justify-center rounded-[14px] bg-primary px-6 text-[17px] text-white transition-colors hover:bg-primary-hover"
              >
                Подробнее
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
