import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "../../components/Container";
import { Avatar } from "../../components/Avatar";
import { BackLink } from "../../components/BackLink";
import { COURSES, courseBySlug, stackBySlug } from "@/lib/stacks";
import { teacherSlugByFullName } from "@/lib/pages";

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) return {};
  return {
    title: `${course.title} — дисциплина кафедры ИУ-3`,
    description:
      course.annotation.slice(0, 180) ||
      `Дисциплина «${course.title}» кафедры ИУ-3 МГТУ им. Н.Э. Баумана.`,
  };
}

/** Все восемь семестров: те, что есть в учебном плане, подсвечены. */
const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = courseBySlug(slug);
  if (!course) notFound();

  const ze = new Map(course.load.map((l) => [l.sem, l.ze]));
  const totalZe = course.load.reduce((n, l) => n + Number(l.ze || 0), 0);
  const techs = course.techs
    .map((t) => stackBySlug(t))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="bg-gray pb-10 lg:pb-14">
      {/* Тёмный герой — как на страницах программ */}
      <section className="bg-ink pb-10 pt-8 text-paper lg:pb-14 lg:pt-12">
        <Container>
          <BackLink href="/stacks" label="назад" dark />
          <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:mt-10 lg:text-[20px]">
            {course.level}
          </p>
          <h1 className="font-display mt-3 max-w-[1000px] hyphens-auto break-words text-[26px] leading-[1.3] sm:text-[34px] lg:text-[44px]" lang="ru">
            {course.title}
          </h1>
          <p className="mt-5 text-[17px] leading-[1.2] text-muted lg:text-[20px]">
            Читает кафедра ИУ-3 «Информационные системы и телекоммуникации»
          </p>
        </Container>
      </section>

      <Container>
        {/* Учебная нагрузка по семестрам */}
        <div className="mt-9 rounded-card border border-[#cfdfff] bg-white p-6 lg:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-[20px] leading-[1.3] lg:text-[24px]">
              Учебная нагрузка
            </h2>
            <span className="text-[16px] leading-[1.2] text-muted">1 ЗЕ = 36 часов</span>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-8">
            {SEMESTERS.map((sem) => {
              const value = ze.get(sem);
              return (
                <div
                  key={sem}
                  className={`flex flex-col items-center rounded-2xl px-2 py-4 ${
                    value !== undefined ? "bg-primary text-white" : "bg-gray text-ink/35"
                  }`}
                >
                  <span className="text-[13px] leading-none">{sem} сем.</span>
                  <span className="font-display mt-2 text-[20px] leading-none">
                    {/* Пустое значение — семестр есть в плане, но объём не указан */}
                    {value || "—"}
                  </span>
                </div>
              );
            })}
          </div>

          {totalZe > 0 && (
            <p className="mt-5 text-[17px] leading-[1.2] text-ink lg:text-[20px]">
              Всего {totalZe} ЗЕ — это {totalZe * 36} часов
            </p>
          )}
        </div>

        {/* Преподаватели */}
        {course.teachers.length > 0 && (
          <div className="mt-5 rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:p-8">
            <h2 className="font-display text-[20px] leading-[1.3] lg:text-[24px]">Преподаватели</h2>
            {/* Если преподаватель есть в составе кафедры — плашка ведёт на его
                страницу; вид плашки при этом не меняется. */}
            <div className="mt-5 flex flex-wrap gap-3">
              {course.teachers.map((t) => {
                const slug = teacherSlugByFullName(t);
                const cls =
                  "flex items-center gap-3 rounded-full bg-gray py-2 pl-2 pr-5 text-[16px] leading-[1.2] text-ink";
                return slug ? (
                  <Link key={t} href={`/faculty/${slug}`} className={`${cls} transition-colors hover:bg-[#ececec]`}>
                    <Avatar slug={slug} name={t} className="size-10 shrink-0" rounded="rounded-full" />
                    {t}
                  </Link>
                ) : (
                  <span key={t} className={cls}>
                    <span
                      className="font-display flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#2f57c4] to-[#1d3a8a] text-[14px] text-white/90"
                      aria-hidden
                    >
                      {t
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((w) => w[0] ?? "")
                        .join("")
                        .toUpperCase()}
                    </span>
                    {t}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Технологии дисциплины */}
        {techs.length > 0 && (
          <div className="mt-5 rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:p-8">
            <h2 className="font-display text-[20px] leading-[1.3] lg:text-[24px]">Технологии</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {techs.map((t) => (
                <Link
                  key={t.slug}
                  href={`/stacks/${t.slug}`}
                  className="group flex items-center gap-4 rounded-2xl bg-gray p-3 transition hover:-translate-y-1 active:scale-[0.98]"
                >
                  <img
                    src={`/images/stacks/${t.slug}.webp`}
                    alt=""
                    width={520}
                    height={520}
                    loading="lazy"
                    className="size-12 shrink-0 rounded-[12px] object-cover"
                  />
                  <span className="font-display min-w-0 hyphens-auto break-words text-[14px] leading-[1.3] text-ink" lang="ru">
                    {t.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Аннотация */}
        {course.annotation && (
          <div className="mt-5 rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:p-8">
            <h2 className="font-display text-[20px] leading-[1.3] lg:text-[24px]">Аннотация</h2>
            <p className="mt-4 max-w-[900px] text-[17px] leading-[1.4] text-ink lg:text-[20px]">
              {course.annotation}
            </p>
          </div>
        )}
      </Container>
    </div>
  );
}
