import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ArrowUpRight } from "../../components/icons/ArrowUpRight";
import { Container } from "../../components/Container";
import { BackLink } from "../../components/BackLink";
import { LEGENDS } from "@/lib/pages";
import { LEGEND_WORK_TYPE_LABEL, legendWorks, type LegendWork } from "@/lib/legends";
import { PUBLICATIONS } from "@/lib/publications";
import { LegendPhoto } from "../LegendPhoto";

/** Сколько работ показывать сразу; остальные — под «Ещё N работ». */
const WORKS_SHOWN = 6;

function plural(n: number, [one, few, many]: [string, string, string]) {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}

/** Карточка работы: год и тип, название, издание; ссылка — если есть. */
function WorkCard({ work }: { work: LegendWork }) {
  const inner = (
    <>
      <span className="font-mono text-[13px] text-primary">
        {[work.year, LEGEND_WORK_TYPE_LABEL[work.type]].filter(Boolean).join(" · ")}
      </span>
      <span className="mt-2 flex items-start justify-between gap-3 text-[16px] font-bold leading-snug text-ink lg:text-[17px]">
        {work.title}
        {work.url && (
          <ArrowUpRight className="mt-0.5 size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        )}
      </span>
      {work.venue && (
        <span className="mt-2 block text-[14px] leading-snug text-ink/50">{work.venue}</span>
      )}
    </>
  );
  return work.url ? (
    <a
      href={work.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-card bg-paper px-6 py-5 transition-colors hover:bg-[#eef0f4]"
    >
      {inner}
    </a>
  ) : (
    <div className="rounded-card bg-paper px-6 py-5">{inner}</div>
  );
}

/** Уникальные легенды: в макете некоторые карточки повторяются. */
const UNIQUE = LEGENDS.filter(
  (l, i) => LEGENDS.findIndex((x) => x.slug === l.slug) === i,
);

export function generateStaticParams() {
  return UNIQUE.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const legend = UNIQUE.find((l) => l.slug === slug);
  return {
    title: legend ? legend.name : "Легенда кафедры",
    description: legend
      ? `${legend.name} — ${legend.role}. Легенда кафедры ИУ-3 МГТУ им. Н.Э. Баумана.`
      : undefined,
  };
}

export default async function LegendPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const legend = UNIQUE.find((l) => l.slug === slug);
  if (!legend) notFound();

  // Работы: список со ссылками из приложения + публикации из общего списка кафедры
  const works = legendWorks(legend);
  const surname = legend.name.trim().split(/\s+/)[0];
  const inPublications = PUBLICATIONS.some((p) => p.authors.includes(surname));
  // Биографии заполняет кафедра; пока её нет — формулировка из макета
  const bio =
    legend.bio ??
    "Один из тех, благодаря кому кафедра ИУ-3 стала такой, какой её знают студенты и выпускники.";

  const others = UNIQUE.filter((l) => l.slug !== legend.slug).slice(0, 4);

  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Крошки — как на странице преподавателя */}
      <div className="border-b border-[#dbe7ff]">
        <Container className="py-8">
          <BackLink href="/legends" />
          <p className="mt-6 max-w-[420px] text-[15px] font-bold leading-snug text-ink lg:text-[16px]">
            Легенды кафедры
          </p>
        </Container>
      </div>

      <Container>
        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-12">
          <div>
            <span className="inline-flex rounded-full bg-[#e8c27b] px-4 py-1.5 text-[13px] font-bold text-ink">
              Легенда
            </span>
            <h1 className="font-display mt-5 max-w-[480px] text-[34px] leading-[1.15] sm:text-[44px] lg:text-[52px]">
              {legend.name}
            </h1>
            <p className="mt-5 max-w-[440px] text-[16px] leading-relaxed text-ink/45 lg:text-[17px]">
              {legend.role}
            </p>
            <div className="mt-8 flex max-w-[560px] flex-col gap-4 text-[16px] leading-relaxed text-ink/80 lg:text-[17px]">
              {bio.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          {/* Портрет: цветной с золотой подложкой, как на карточке в списке */}
          <div
            className="relative aspect-square w-full overflow-hidden rounded-card"
            style={{
              backgroundImage:
                "repeating-linear-gradient(119deg, rgba(181,143,72,0.55) 0 12px, rgba(181,143,72,0) 12px 52px), linear-gradient(171deg, #e8c27b 9%, #b58f48 97%)",
            }}
          >
            {/* Отдельный кадр, обрезанный по силуэту: в карточках списка у фото
                широкие прозрачные поля, из-за них портрет «висел» в рамке */}
            {legend.photo ? (
              <img
                src={legend.photo.replace("/card-", "/full-")}
                alt={legend.name}
                width={1024}
                height={1280}
                fetchPriority="high"
                className="absolute inset-0 size-full object-cover object-top"
              />
            ) : (
              <LegendPhoto legend={legend} />
            )}
          </div>
        </div>

        {/* Факты — короткой лентой, как в приложении */}
        {legend.facts && legend.facts.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
              Коротко
            </h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:gap-4">
              {legend.facts.map((fact) => (
                <li
                  key={fact}
                  className="flex gap-3 rounded-card bg-paper px-6 py-5 text-[15px] leading-snug text-ink/80 lg:text-[16px]"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#b58f48]" aria-hidden />
                  {fact}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Работы: книги, статьи, доклады и изобретения со ссылками */}
        {works.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
                  Работы
                </h2>
                <p className="mt-2 text-[15px] text-ink/45">
                  {works.length} {plural(works.length, ["работа", "работы", "работ"])}
                </p>
              </div>
              {inPublications && (
                <Link
                  href={`/publications?q=${encodeURIComponent(surname)}`}
                  className="group inline-flex items-center gap-2 rounded-[16px] border border-[rgba(0,136,255,0.26)] bg-white px-6 py-4 text-[16px] text-ink transition hover:border-[rgba(0,136,255,0.5)]"
                >
                  В публикациях кафедры
                  <ArrowUpRight className="size-5 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>

            <ul className="mt-8 flex flex-col gap-3">
              {works.slice(0, WORKS_SHOWN).map((w) => (
                <li key={`${w.year}-${w.title}`}>
                  <WorkCard work={w} />
                </li>
              ))}
            </ul>

            {works.length > WORKS_SHOWN && (
              <details className="group/more mt-5">
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[16px] border border-[rgba(0,136,255,0.26)] bg-white px-6 py-4 text-[16px] text-ink transition hover:border-[rgba(0,136,255,0.5)] [&::-webkit-details-marker]:hidden">
                  <span className="group-open/more:hidden">
                    Ещё {works.length - WORKS_SHOWN}{" "}
                    {plural(works.length - WORKS_SHOWN, ["работа", "работы", "работ"])}
                  </span>
                  <span className="hidden group-open/more:inline">Свернуть</span>
                  <ChevronDown className="size-5 text-primary transition-transform group-open/more:rotate-180" />
                </summary>
                <ul className="mt-5 flex flex-col gap-3">
                  {works.slice(WORKS_SHOWN).map((w) => (
                    <li key={`${w.year}-${w.title}`}>
                      <WorkCard work={w} />
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {/* Другие легенды */}
        {others.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
              Другие легенды кафедры
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {others.map((l) => (
                <Link
                  key={l.slug}
                  href={`/legends/${l.slug}`}
                  className="group flex flex-col gap-3 rounded-[24px] bg-gray p-3 transition hover:bg-[#eef0f4] active:scale-[0.98] sm:gap-4 sm:rounded-[34px] sm:p-5"
                >
                  <div
                    className="relative aspect-[265/215] w-full overflow-hidden rounded-[16px] rounded-br-[20px]"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(119deg, rgba(181,143,72,0.55) 0 10px, rgba(181,143,72,0) 10px 46px), linear-gradient(171deg, #e8c27b 9%, #b58f48 97%)",
                    }}
                  >
                    <LegendPhoto legend={l} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-[13px] leading-snug text-ink/70 sm:text-[15px]">
                      {l.role}
                    </p>
                    <p className="font-display flex items-start justify-between gap-2 text-[14px] leading-[1.3] sm:text-[17px]">
                      {l.name}
                      <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:size-5" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
