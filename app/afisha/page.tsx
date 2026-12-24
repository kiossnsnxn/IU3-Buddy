import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Suspense } from "react";
import { EventsExplorer } from "./EventsExplorer";
import { AfishaRouter } from "./AfishaRouter";

export const metadata: Metadata = {
  title: "Афиша мероприятий",
  description:
    "Живая афиша мероприятий для студентов ИУ-3: события МГТУ им. Н.Э. Баумана, спортклуба и студенческих сообществ — с фильтрами и поиском.",
};

/** Афиша целиком: герой, вкладки и список событий. */
function AfishaMain() {
  return (
    <div className="bg-gray pb-16 lg:pb-24">
      <Container className="pb-4 pt-8 lg:pt-10">
        {/* На мобильном — кнопка «назад», на десктопе — чип раздела (как в макете) */}
        <div className="lg:hidden">
          <BackLink label="назад" />
        </div>
        {/* Чип раздела — макет: белая пилюля, синий текст 20px */}
        <span className="hidden items-center rounded-[50px] bg-white px-5 py-3 text-[17px] leading-[1.2] text-primary lg:text-[20px] lg:inline-flex">
          События кафедры
        </span>

        {/* Hero — тёмная скруглённая карточка */}
        {/* В макете фон героя — сплошной #1a1a1f без градиента и свечения */}
        <div className="relative mt-24 overflow-visible rounded-[34px] bg-ink p-7 text-paper lg:mt-5 lg:overflow-hidden lg:p-11">
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <img
              src="/images/events/afisha-hero.webp"
              width={900}
              height={900}
              alt=""
              aria-hidden
              fetchPriority="high"
              className="pointer-events-none -mt-28 mb-2 w-[280px] select-none self-center lg:hidden"
            />
            <div>
              <h1 className="font-display text-[30px] leading-[1.1] sm:text-[44px] lg:text-[56px]">
                Афиша мероприятий ИУ-3
              </h1>
              <p className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-paper/55 lg:text-[18px]">
                Мероприятия Бауманки для студентов ИУ-3: лекции, конференции, хакатоны,
                карьерные встречи, спорт и культура. Афиша обновляется сама — из тех же источников,
                что и в мобильном приложении кафедры
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
                <a
                  href="#events"
                  className="inline-flex h-[64px] w-full items-center justify-center gap-2 rounded-[16px] bg-primary sm:w-auto px-6 text-[15px] font-bold text-white transition-colors hover:bg-primary-hover"
                >
                  Смотреть Афишу
                  <ArrowDownRight className="size-5" strokeWidth={2.5} />
                </a>
                <Link
                  href="/schedule"
                  className="inline-flex h-[64px] w-full items-center justify-center gap-2 rounded-[16px] bg-white sm:w-auto px-6 text-[15px] font-bold text-ink transition-colors hover:bg-[#ececec]"
                >
                  Смотреть расписание
                  <ArrowDownRight className="size-5" strokeWidth={2.5} />
                </Link>
              </div>
            </div>
            <img
              src="/images/events/afisha-hero.webp"
              width={900}
              height={900}
              alt=""
              aria-hidden
              fetchPriority="high"
              className="pointer-events-none mx-auto -my-6 hidden w-[320px] select-none lg:mx-0 lg:ml-auto lg:block lg:w-[440px]"
            />
          </div>
        </div>
      </Container>

      <Container className="pt-6">
        {/* Табы Афиша / Расписание — макет 3077:24993:
            контейнер r22 p10 gap12 на #fcfcfc с мягкой тенью, вкладки r18,
            текст h2 (Druk Text Wide Cyr Medium 20) по левому краю. */}
        <div className="flex gap-3 rounded-[22px] bg-paper p-2.5 shadow-[0_5px_10px_rgba(72,78,94,0.08)]">
          <span className="font-display flex flex-1 items-center rounded-[18px] bg-primary px-4 pb-5 pt-4 text-[16px] leading-none lg:px-[30px] lg:pb-6 lg:pt-5 lg:text-[20px] text-paper">
            Афиша
          </span>
          <Link
            href="/schedule"
            className="font-display flex flex-1 items-center rounded-[18px] bg-paper px-4 pb-5 pt-4 text-[16px] leading-none lg:px-[30px] lg:pb-6 lg:pt-5 lg:text-[20px] text-ink transition-colors hover:bg-gray"
          >
            Расписание
          </Link>
        </div>

        {/* Заголовок раздела — в макете описание справа, серое #aaa5b0 */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:items-start">
          <h2 className="font-display text-[26px] leading-[1.3] lg:text-[34px]">
            Все события в одном месте
          </h2>
          <p className="text-[17px] leading-[1.2] text-muted lg:text-[20px]">
            «Главное» — умный порядок, как на главном экране приложения: сегодняшние
            и крупные события выше, объявления о наборах ниже. Рубрики и источники помогают
            быстро найти нужный формат
          </p>
        </div>

        <EventsExplorer />
      </Container>
    </div>
  );
}

export default function AfishaPage() {
  // useSearchParams в статическом экспорте требует Suspense; в HTML попадает сама афиша
  const main = <AfishaMain />;
  return (
    <Suspense fallback={main}>
      <AfishaRouter>{main}</AfishaRouter>
    </Suspense>
  );
}
