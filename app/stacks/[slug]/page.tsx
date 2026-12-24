import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "../../components/Container";
import { BackLink } from "../../components/BackLink";
import { ArrowUpRight } from "../../components/icons/ArrowUpRight";
import { ALL_STACKS, courseBySlug, groupOfStack, stackBySlug } from "@/lib/stacks";

export function generateStaticParams() {
  return ALL_STACKS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const stack = stackBySlug(slug);
  if (!stack) return {};
  return {
    title: `${stack.name} — стек технологий`,
    description: `Дисциплины кафедры ИУ-3, в которых изучается ${stack.name}.`,
  };
}

export default async function StackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stack = stackBySlug(slug);
  if (!stack) notFound();

  const group = groupOfStack(stack.slug);
  const courses = stack.courses
    .map((c) => courseBySlug(c))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  // Технологии из той же группы — как «смежные» внизу страницы
  const siblings = ALL_STACKS.filter(
    (s) => s.slug !== stack.slug && groupOfStack(s.slug) === group
  ).slice(0, 8);

  return (
    <div className="bg-gray py-10 lg:pb-14 lg:pt-12">
      <Container>
        <BackLink href="/stacks" label="назад" />

        {/* Шапка технологии: логотип + название */}
        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
          <img
            src={`/images/stacks/${stack.slug}.webp`}
            alt={stack.name}
            width={520}
            height={520}
            className="size-[132px] shrink-0 rounded-[26px] object-cover lg:size-[168px]"
          />
          <div>
            {group && (
              <p className="font-display text-[17px] leading-[1.3] text-muted lg:text-[20px]">
                {group}
              </p>
            )}
            <h1 className="font-display mt-2 hyphens-auto break-words text-[30px] leading-[1.3] sm:text-[38px] lg:text-[48px]" lang="ru">
              {stack.name}
            </h1>
            <p className="mt-3 text-[17px] leading-[1.2] text-ink lg:text-[20px]">
              Технология изучается в {courses.length}{" "}
              {courses.length === 1 ? "дисциплине" : "дисциплинах"} кафедры
            </p>
          </div>
        </div>

        {/* Дисциплины */}
        <h2 className="font-display mt-12 text-[24px] leading-[1.3] lg:text-[34px]">
          Где изучается
        </h2>
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {courses.map((course) => (
            <Link
              key={course.slug}
              href={`/courses/${course.slug}`}
              className="group flex flex-col rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] transition hover:-translate-y-1 active:scale-[0.98] lg:p-7"
            >
              <span className="text-[16px] leading-[1.2] text-muted">{course.level}</span>
              <span className="font-display mt-3 text-[19px] leading-[1.3] text-ink lg:text-[22px]">
                {course.title}
              </span>
              <div className="mt-5 flex flex-wrap gap-2">
                {course.load.map((l) => (
                  <span
                    key={l.sem}
                    className="rounded-full bg-gray px-4 py-2 text-[14px] text-ink/80"
                  >
                    {l.sem} семестр{l.ze ? ` · ${l.ze} ЗЕ` : ""}
                  </span>
                ))}
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-[16px] text-primary">
                Открыть дисциплину
                <ArrowUpRight className="size-[22px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          ))}
        </div>

        {/* Смежные технологии */}
        {siblings.length > 0 && (
          <>
            <h2 className="font-display mt-14 text-[24px] leading-[1.3] lg:text-[34px]">
              Рядом в разделе
            </h2>
            <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-4">
              {siblings.map((s) => (
                <Link
                  key={s.slug}
                  href={`/stacks/${s.slug}`}
                  className="group flex min-w-0 items-center gap-4 rounded-card bg-paper p-4 transition hover:-translate-y-1 active:scale-[0.98]"
                >
                  <img
                    src={`/images/stacks/${s.slug}.webp`}
                    alt=""
                    width={520}
                    height={520}
                    loading="lazy"
                    className="size-14 shrink-0 rounded-[14px] object-cover"
                  />
                  <span className="font-display min-w-0 hyphens-auto break-words text-[15px] leading-[1.3] text-ink" lang="ru">
                    {s.name}
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
