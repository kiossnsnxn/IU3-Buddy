import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { Avatar } from "../components/Avatar";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { TEACHERS } from "@/lib/pages";

export const metadata: Metadata = {
  title: "Профессорско-преподавательский состав",
  description:
    "Преподаватели кафедры ИУ-3 «Информационные системы и телекоммуникации» МГТУ им. Н.Э. Баумана.",
};

export default function FacultyPage() {
  return (
    <div className="bg-gray py-10 lg:pb-14 lg:pt-12">
      <Container>
        <BackLink label="назад" />

        <div className="mt-8 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="font-display max-w-[720px] text-[20px] leading-[1.3] sm:text-[26px] lg:text-[34px]">
            Профессорско-преподавательский состав
          </h1>
          {/* Публикации сотрудников — отдельный раздел */}
          <Link
            href="/publications"
            className="group inline-flex h-[63px] shrink-0 items-center gap-3 self-start rounded-[18px] border border-[rgba(0,136,255,0.26)] bg-white px-6 text-[17px] text-ink transition hover:border-[rgba(0,136,255,0.5)] active:scale-[0.98] lg:self-auto lg:text-[20px]"
          >
            <span className="font-display">Публикации</span>
            <ArrowUpRight className="size-[22px] text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {TEACHERS.map((person) => (
            <Link
              key={person.slug}
              href={`/faculty/${person.slug}`}
              className="group flex flex-col gap-3 transition active:scale-[0.98] sm:gap-4"
            >
              <Avatar
                slug={person.slug}
                name={person.name}
                className="aspect-square"
                rounded="rounded-card"
              />
              <div className="flex flex-col gap-1.5">
                <span className="text-[16px] font-bold text-primary sm:text-[18px]">{person.name}</span>
                <span className="text-[13px] leading-snug text-ink sm:text-[15px]">{person.role}</span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}
