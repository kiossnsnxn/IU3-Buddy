import Link from "next/link";
import { Container } from "../Container";
import { ArrowUpRight } from "../icons/ArrowUpRight";
import { CodeIcon, StudentIcon } from "../icons/FigmaIcons";
import { HERO } from "@/lib/content";
import { ThinkerEasterEgg } from "./ThinkerEasterEgg";

export function Hero() {
  return (
    <section className="pt-5 pb-12 lg:pt-5 lg:pb-16">
      <Container>
        <div className="grid items-stretch gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Левая колонка */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-1 flex-col justify-between gap-8 rounded-card bg-gray p-7 lg:p-10">
              {/* Размеры сняты с макетов: мобильный 2686:9532 — блок 326×104,
                  четыре строки по 26px (20px при интерлиньяже 1.3); десктопный
                  2686:9266 — 557×176, четыре строки по 44px (38px при 1.15) */}
              <h1 className="font-display text-[20px] leading-[1.3] sm:text-[28px] sm:leading-[1.2] lg:max-w-[560px] lg:text-[38px] lg:leading-[1.15]">
                {HERO.title}
              </h1>
              <div className="flex flex-col gap-6">
                <p className="max-w-[460px] text-[17px] leading-[1.2] text-ink lg:text-[20px]">
                  {HERO.subtitle}
                </p>
                {/* На мобильном кнопка во всю ширину карточки и со скруглением
                    прямоугольника — как в макете; на десктопе остаётся «пилюлей» */}
                <Link
                  href={HERO.primary.href}
                  className="inline-flex h-[64px] w-full items-center justify-center rounded-[20px] bg-ink px-8 text-[17px] font-bold text-paper transition-colors hover:bg-ink/85 active:scale-[0.99] lg:h-[63px] lg:w-auto lg:self-start lg:rounded-full lg:text-[18px]"
                >
                  {HERO.primary.label}
                </Link>
              </div>
            </div>

            {/* Быстрые карточки-навигация (порядок и вид — как в макете: обе синие) */}
            <div className="grid gap-5 sm:grid-cols-2">
              <QuickCard
                href="/stacks"
                icon={<CodeIcon className="size-6" />}
                title="Стеки технологий"
              />
              <QuickCard
                href="/directions"
                icon={<StudentIcon className="size-6" />}
                title="Поступающим"
              />
            </div>
          </div>

          {/* Скульптура + код-блок */}
          <div className="relative order-first min-h-[320px] overflow-hidden rounded-card bg-gradient-to-br from-[#e9edf6] to-[#cdd6ea] lg:order-none lg:min-h-[460px]">
            {/* <img> вместо background-image: браузер находит картинку сразу из HTML,
                а не после загрузки CSS — быстрее LCP на главной */}
            <ThinkerEasterEgg>
              <img
                src="/images/hero-statue.webp"
                width={1286}
                height={1348}
                alt=""
                aria-hidden
                fetchPriority="high"
                draggable={false}
                className="size-full object-cover object-center"
              />
            </ThinkerEasterEgg>
          </div>
        </div>
      </Container>
    </section>
  );
}

function QuickCard({
  href,
  icon,
  title,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    // Макет 2686:9271: карточка 302×232, радиус 34, паддинги 30/20/24;
    // кружок иконки 60×60 на заливке #f6f6f6 с прозрачностью 14%,
    // стрелка 30×30 прижата к нижнему краю.
    <Link
      href={href}
      className="group flex items-end gap-2.5 rounded-[28px] bg-primary px-6 pb-5 pt-4 text-paper transition-transform hover:-translate-y-1 active:scale-[0.98] lg:rounded-[34px] lg:px-[30px] lg:pb-6 lg:pt-5"
    >
      <span className="flex h-[150px] flex-1 flex-col justify-between lg:h-[188px]">
        <span className="flex size-[52px] items-center justify-center rounded-full bg-[rgba(246,246,246,0.14)] lg:size-[60px]">
          {icon}
        </span>
        <span className="font-display text-[18px] leading-none lg:text-[20px]">{title}</span>
      </span>
      <ArrowUpRight className="size-[26px] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 lg:size-[30px]" />
    </Link>
  );
}
