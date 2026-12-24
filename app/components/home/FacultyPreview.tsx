import Link from "next/link";
import { ArrowUpRight } from "../icons/ArrowUpRight";
import { Container } from "../Container";
import { Avatar } from "../Avatar";
import { FACULTY, FACULTY_INTRO } from "@/lib/content";

export function FacultyPreview() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <h2 className="font-display text-[26px] max-[390px]:text-[6vw] [overflow-wrap:anywhere] leading-tight sm:text-[30px] lg:text-[34px]">
          Профессорско-преподавательский состав
        </h2>
        <p className="mt-5 max-w-[920px] text-[17px] leading-[1.2] text-ink lg:text-[20px]">
          {FACULTY_INTRO}
        </p>

        {/* Широкие карточки с аватаром слева и голубой рамкой — как в макете.
            Последняя ячейка сетки на десктопе — синяя кнопка «Все преподаватели». */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FACULTY.map((person) => (
            <Link
              key={person.slug}
              href={`/faculty/${person.slug}`}
              className="group flex flex-row items-center gap-4 rounded-card border border-[#cfdfff] bg-white p-5 transition hover:border-primary/40 active:scale-[0.98]"
            >
              <Avatar
                slug={person.slug}
                name={person.name}
                rounded="rounded-full"
                className="h-16 w-16 shrink-0 lg:h-[72px] lg:w-[72px]"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-[18px] font-bold text-ink lg:text-[19px]">
                  {person.name}
                </span>
                <span className="text-[14px] leading-snug text-ink/45">{person.role}</span>
              </div>
            </Link>
          ))}

          <Link
            href="/faculty"
            className="group flex min-h-[112px] items-center justify-center gap-3 rounded-card bg-primary px-6 text-[17px] font-bold text-white transition hover:bg-primary-hover active:scale-[0.98] lg:text-[18px]"
          >
            Все преподаватели
            <ArrowUpRight className="size-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
