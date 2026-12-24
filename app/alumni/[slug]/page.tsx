import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "../../components/icons/ArrowUpRight";
import { Container } from "../../components/Container";
import { BackLink } from "../../components/BackLink";
import { Traces } from "../../components/alumni/Traces";
import { ALUMNI } from "@/lib/pages";

export function generateStaticParams() {
  return ALUMNI.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const a = ALUMNI.find((x) => x.slug === slug);
  return {
    title: a ? `${a.name} — выпускник ИУ-3` : "Выпускник ИУ-3",
    description: a
      ? `${a.role}, ${a.company}.${a.year ? ` Выпуск ${a.year} года,` : ""} кафедра ИУ-3.`
      : undefined,
  };
}

export default async function AlumnusPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const person = ALUMNI.find((a) => a.slug === slug);
  if (!person) notFound();

  const others = ALUMNI.filter((a) => a.slug !== person.slug).slice(0, 4);
  const initials = person.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Шапка на плате — тот же язык, что и на лендинге раздела */}
      <section className="relative overflow-hidden bg-[#131317] pb-12 pt-8 text-paper lg:pb-16 lg:pt-10">
        <Traces className="opacity-30 lg:opacity-70" />

        <Container className="relative">
          <BackLink href="/alumni" label="назад" dark />

          <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-12">
            {/* Портрет */}
            <div className="relative aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-card bg-gradient-to-b from-[#2f57c4] to-[#16265e]">
              <span className="font-display absolute inset-0 flex items-center justify-center text-[56px] text-white/35">
                {initials}
              </span>
              {person.photo && (
                <span
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${person.photo})` }}
                  aria-hidden
                />
              )}
              {person.year && (
                <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1.5 font-mono text-[13px] text-light-blue backdrop-blur-sm">
                  выпуск {person.yearApprox ? "≈ " : ""}{person.year}
                </span>
              )}
            </div>

            <div>
              <p className="font-mono text-[13px] uppercase tracking-[0.18em] text-light-blue">
                {person.track}
              </p>
              <h1 className="font-display mt-4 text-[30px] leading-[1.12] sm:text-[40px] lg:text-[52px]">
                {person.name}
              </h1>
              <p className="mt-5 text-[18px] font-bold leading-snug text-paper lg:text-[20px]">
                {person.role}
              </p>
              <p className="mt-1 text-[16px] text-paper/55">{person.company}</p>

              {person.stack.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-2">
                  {person.stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-full border border-white/12 px-4 py-2 text-[14px] text-paper/80"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Container>
      </section>

      <Container>
        {/* Биография и достижения — те же, что в приложении */}
        {(person.about || person.awards) && (
          <section className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            {person.about && (
              <div className="rounded-card bg-paper px-7 py-8 lg:px-10 lg:py-10">
                <h2 className="font-display text-[22px] leading-tight text-ink lg:text-[26px]">
                  Биография
                </h2>
                {/* Абзацы — как в приложении, разделены пустой строкой */}
                <div className="mt-5 flex max-w-[640px] flex-col gap-4 text-[17px] leading-relaxed text-ink/70 lg:text-[19px]">
                  {person.about.split("\n\n").map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            )}
            {person.awards && person.awards.length > 0 && (
              <div className="rounded-card bg-ink px-7 py-8 text-paper lg:px-9 lg:py-10">
                <h2 className="font-display text-[22px] leading-tight lg:text-[26px]">
                  Достижения
                </h2>
                <ul className="mt-6 flex flex-col gap-4">
                  {person.awards.map((a) => (
                    <li key={a} className="flex gap-3 text-[15px] leading-snug text-paper/75">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Цитата — только если выпускник её действительно давал */}
        {person.quote && (
          <blockquote className="mt-12 rounded-card bg-paper px-7 py-10 lg:mt-16 lg:px-12 lg:py-14">
            <p className="max-w-[820px] text-[22px] font-bold leading-[1.35] text-ink sm:text-[28px] lg:text-[34px]">
              «{person.quote}»
            </p>
          </blockquote>
        )}

        {/* Путь после выпуска: порядок шагов несёт смысл, поэтому это таймлайн */}
        {person.path && person.path.length > 0 && (
          <section className="mt-14 lg:mt-20">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
              Путь после выпуска
            </h2>
            <ol className="mt-8 border-l border-primary/25 pl-6 lg:pl-8">
              {person.path.map((step) => (
                <li key={step.year} className="relative pb-8 last:pb-0">
                  <span
                    className="absolute -left-[31px] top-1.5 size-3 rounded-full bg-primary ring-4 ring-primary/20 lg:-left-[39px]"
                    aria-hidden
                  />
                  <span className="font-mono text-[14px] text-primary">{step.year}</span>
                  <h3 className="font-display mt-2 text-[18px] leading-snug text-ink lg:text-[20px]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[640px] text-[15px] leading-relaxed text-ink/60 lg:text-[16px]">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Другие выпускники */}
        {others.length > 0 && (
          <section className="mt-14 lg:mt-20">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
              Другие выпускники
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {others.map((a) => (
                <Link
                  key={a.slug}
                  href={`/alumni/${a.slug}`}
                  className="group flex flex-col gap-3 rounded-card bg-paper p-5 transition-colors hover:bg-[#eef0f4]"
                >
                  <span className="font-mono text-[13px] text-primary">
                    {a.year ? `${a.yearApprox ? "≈ " : ""}${a.year}` : "ИУ-3"}
                  </span>
                  <h3 className="font-display text-[16px] leading-snug text-ink lg:text-[17px]">
                    {a.role}
                  </h3>
                  <p className="text-[14px] leading-snug text-ink/55">{a.company}</p>
                  <p className="mt-auto flex items-end justify-between gap-2 pt-3 text-[14px] text-ink/80">
                    {a.name}
                    <ArrowUpRight
                      className="size-4 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
