import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ArrowUpRight } from "../../components/icons/ArrowUpRight";
import { Container } from "../../components/Container";
import { BackLink } from "../../components/BackLink";
import { Avatar } from "../../components/Avatar";
import { TEACHERS, TEACHER_DETAILS, type TeacherDetail } from "@/lib/pages";
import { PUBLICATIONS } from "@/lib/publications";
import {
  PROFILE_LABELS,
  PUBLICATION_TYPE_LABELS,
  TEACHER_LINKS,
  type ProfileKind,
  type TeacherLinks,
  type TeacherPublication,
} from "@/lib/teacherLinks";

export function generateStaticParams() {
  return TEACHERS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const teacher = TEACHERS.find((t) => t.slug === slug);
  return { title: teacher ? teacher.name : "Преподаватель" };
}

/**
 * Аккордеон-блок по макету 2695:19183: белая карточка-заголовок с 3D-иконкой
 * 80×80, название Druk Medium 16 синим и шевроном, ниже — карточка с текстом.
 */
function InfoAccordion({
  icon,
  title,
  children,
}: {
  /** Имя файла иконки в /public/images/faculty/icons */
  icon: "about" | "education" | "science" | "interests";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details open className="group flex flex-col gap-3">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-[12px] bg-white p-2.5 shadow-[0_5px_10px_rgba(72,78,94,0.08)] [&::-webkit-details-marker]:hidden">
        <span className="flex size-[80px] shrink-0 items-center justify-center p-2">
          <img
            src={`/images/faculty/icons/${icon}.webp`}
            alt=""
            aria-hidden
            className="size-full object-contain"
          />
        </span>
        <h2 className="font-display flex-1 text-[16px] leading-[1.3] text-primary">{title}</h2>
        <ChevronDown className="mr-2 size-6 shrink-0 text-primary transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 rounded-[12px] bg-white p-5 text-[16px] leading-[1.3] text-ink shadow-[0_5px_10px_rgba(72,78,94,0.08)]">
        {children}
      </div>
    </details>
  );
}

type ProfileLink = { label: string; url: string; kind?: ProfileKind };

/** Профили из научных баз; Telegram, ВКонтакте и личные сайты — просто ссылки */
const SCHOLAR_KINDS = new Set<ProfileKind>([
  "researchgate",
  "google_scholar",
  "elibrary",
  "orcid",
  "scopus",
  "istina",
  "dblp",
]);

const normalizeUrl = (url: string) =>
  url
    .toLowerCase()
    .replace(/^https?:\/\/(www\.)?/, "")
    .replace(/\/+$/, "")
    .replace(/_/g, "-");

/** Профили из TEACHER_LINKS плюс ручной профиль из TEACHER_DETAILS, без дублей */
function collectProfiles(
  manual: TeacherDetail["profile"],
  list: TeacherLinks["profiles"] = [],
): ProfileLink[] {
  const result: ProfileLink[] = list.map((p) => ({
    kind: p.kind,
    label: PROFILE_LABELS[p.kind],
    url: p.url,
  }));
  if (
    manual &&
    !result.some((p) => p.label === manual.label || normalizeUrl(p.url) === normalizeUrl(manual.url))
  ) {
    result.unshift(manual);
  }
  return result;
}

function profilesCaption(profiles: ProfileLink[]) {
  const scholarly = profiles.filter((p) => !p.kind || SCHOLAR_KINDS.has(p.kind)).length;
  if (scholarly === profiles.length) {
    return profiles.length > 1 ? "Научные профили" : "Научный профиль";
  }
  return scholarly === 0 ? "Ссылки" : "Профили и ссылки";
}

/** Склонение по числу: 1 публикация, 2 публикации, 5 публикаций */
function plural(n: number, [one, few, many]: [string, string, string]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Внешняя ссылка, если у работы есть DOI или страница, иначе — просто блок */
function MaybeLink({
  href,
  className,
  children,
}: {
  href?: string;
  className: string;
  children: React.ReactNode;
}) {
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`group ${className}`}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** Тёмная карточка работы — в стиле карточек публикаций из макета */
function PublicationCard({ pub }: { pub: TeacherPublication }) {
  return (
    <MaybeLink
      href={pub.url}
      className="flex min-h-[210px] flex-col justify-between gap-6 rounded-card bg-ink p-7 text-paper transition-colors hover:bg-[#202026]"
    >
      <div className="flex flex-col gap-3">
        <span className="text-[13px] text-paper/50">
          {pub.year} · {PUBLICATION_TYPE_LABELS[pub.type]}
        </span>
        <h3 className="font-display line-clamp-6 text-[17px] leading-snug">{pub.title}</h3>
      </div>
      {pub.url && (
        <ArrowUpRight className="size-6 self-end text-paper/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
      )}
    </MaybeLink>
  );
}

/** Строка в раскрывающемся списке остальных работ */
function PublicationRow({ pub }: { pub: TeacherPublication }) {
  return (
    <MaybeLink
      href={pub.url}
      className="grid grid-cols-[48px_1fr_auto] items-start gap-x-4 py-4 lg:grid-cols-[64px_1fr_auto]"
    >
      <span className="font-display pt-0.5 text-[15px] text-muted lg:text-[16px]">{pub.year}</span>
      <span className="flex flex-col gap-1">
        <span className="text-[15px] font-bold leading-snug text-ink transition-colors group-hover:text-primary lg:text-[16px]">
          {pub.title}
        </span>
        <span className="text-[13px] text-ink/50">{PUBLICATION_TYPE_LABELS[pub.type]}</span>
      </span>
      {pub.url ? (
        <ArrowUpRight className="mt-0.5 size-5 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      ) : (
        <span className="size-5" aria-hidden />
      )}
    </MaybeLink>
  );
}

export default async function TeacherPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const teacher = TEACHERS.find((t) => t.slug === slug);
  if (!teacher) notFound();

  const detail = TEACHER_DETAILS[slug];
  const links = TEACHER_LINKS[slug];
  const fullName = detail?.fullName ?? links?.fullName ?? teacher.name;
  const title = detail?.title ?? teacher.role;
  const email = detail?.email ?? links?.email;
  const profiles = collectProfiles(detail?.profile, links?.profiles);
  const publications = links?.publications ?? [];
  // Синяя плашка на первой фразе цитаты (до первой запятой) — как в макете
  const surname = fullName.trim().split(/\s+/)[0];
  const aboutHead = detail?.about ? detail.about.split(",")[0] + "," : "";
  const aboutTail = detail?.about ? detail.about.slice(aboutHead.length) : "";
  // Ссылка на общий раздел — только если там есть работы этого автора
  const inPublications = PUBLICATIONS.some((p) => p.authors.includes(surname));
  // Рядом с карточкой стажа помещаются 2×2 работы, без неё — два ряда по три
  const featured = publications.slice(0, detail?.experience ? 4 : 6);
  const rest = publications.slice(featured.length);

  return (
    <div className="bg-gray pb-10 lg:pb-14">
      {/* Хлебные крошки с разделителем, как в макете */}
      <div className="border-b border-[#dbe7ff]">
        <Container className="py-8">
          <BackLink href="/faculty" />
          <p className="mt-6 max-w-[420px] text-[15px] font-bold leading-snug text-ink lg:text-[16px]">
            Профессорско-преподавательский состав
          </p>
        </Container>
      </div>

      <Container>
        {/* Hero: имя слева, фото справа */}
        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-12">
          <div>
            <h1 className="font-display max-w-[480px] text-[34px] leading-[1.15] sm:text-[44px] lg:text-[52px]">
              {fullName}
            </h1>
            <p className="mt-5 max-w-[440px] text-[17px] leading-[1.2] text-muted lg:text-[20px]">
              {title}
            </p>
            {(email || profiles.length > 0) && (
              <div className="mt-8 flex max-w-[360px] flex-col gap-3 lg:mt-12">
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="flex flex-col gap-1 rounded-card bg-paper p-5 transition-colors hover:bg-[#eef0f4]"
                  >
                    <span className="text-[13px] text-ink/50">Email</span>
                    <span className="break-all text-[17px] font-bold text-ink">{email}</span>
                  </a>
                )}
                {profiles.length > 0 && (
                  <div className="flex flex-col gap-3 rounded-card bg-paper p-5">
                    <span className="text-[13px] text-ink/50">{profilesCaption(profiles)}</span>
                    <div className="flex flex-wrap gap-2">
                      {profiles.map((p) => (
                        <a
                          key={p.url}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1.5 rounded-pill border border-[rgba(0,136,255,0.26)] bg-white py-2 pl-4 pr-3 text-[15px] font-bold text-ink transition hover:border-[rgba(0,136,255,0.5)]"
                        >
                          {p.label}
                          <ArrowUpRight className="size-4 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Для Алфимцева в макете отдельный кадр с 3D-иконками (2695:19119) */}
          {slug === "alfimcev" ? (
            <img
              src="/images/faculty/hero-alfimcev.webp"
              alt={teacher.name}
              width={1288}
              height={1221}
              className="w-full rounded-card object-cover"
            />
          ) : (
            <Avatar
              slug={teacher.slug}
              name={teacher.name}
              className="aspect-square w-full"
              rounded="rounded-card"
            />
          )}
        </div>

        {/* Аккордеоны 2×2 */}
        {detail && (
          <div className="mt-12 grid items-start gap-5 lg:grid-cols-2">
            {detail.aboutFull && (
              <InfoAccordion icon="about" title="О преподавателе">
                <p>{detail.aboutFull}</p>
              </InfoAccordion>
            )}
            {detail.disciplines && (
              <InfoAccordion icon="education" title="Образовательная деятельность">
                <ol className="list-decimal space-y-1.5 pl-5">
                  {detail.disciplines.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ol>
              </InfoAccordion>
            )}
            {detail.interests && (
              <InfoAccordion icon="interests" title="Научные интересы">
                <ol className="list-decimal space-y-1.5 pl-5">
                  {detail.interests.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ol>
              </InfoAccordion>
            )}
            {detail.science && (
              <InfoAccordion icon="science" title="Научная деятельность">
                <p>Автор научных работ по:</p>
                <ol className="mt-1 list-decimal space-y-1.5 pl-5">
                  {detail.science.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ol>
              </InfoAccordion>
            )}
          </div>
        )}

        {/* Цитата с синей плашкой */}
        {detail?.about && (
          // На мобильном кубок стоит под текстом и крупный, на десктопе — справа
          <div className="mt-14 flex flex-col gap-8 rounded-card bg-paper px-7 py-10 lg:mt-20 lg:flex-row lg:items-center lg:px-12 lg:py-14">
            <p className="max-w-[820px] flex-1 text-[24px] font-bold leading-[1.35] text-ink sm:text-[30px] lg:text-[36px]">
              <span className="box-decoration-clone bg-primary px-2 text-white">
                {aboutHead}
              </span>
              {aboutTail}
            </p>
            {/* 3D-кубок — макет 2695:19160, повёрнут на 11° против часовой
                (замер по нижней грани синей подложки) */}
            <img
              src="/images/faculty/icons/trophy.webp"
              alt=""
              aria-hidden
              loading="lazy"
              className="w-[62%] max-w-[280px] rotate-[-11deg] self-end select-none lg:w-[240px] lg:max-w-none lg:shrink-0 lg:self-auto"
            />
          </div>
        )}

        {/* Научные публикации: первые работы — тёмными карточками, остальные — списком под катом */}
        {(publications.length > 0 || (detail?.works?.length ?? 0) > 0 || detail?.experience) && (
          <section className="mt-14 lg:mt-20">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">
                Научные публикации
                {publications.length > 0 && (
                  <span className="ml-3 align-middle text-[17px] text-muted lg:text-[20px]">
                    {publications.length}
                  </span>
                )}
              </h2>
              {inPublications && (
                <Link
                  href={`/publications?q=${encodeURIComponent(surname)}`}
                  className="group inline-flex items-center gap-2 rounded-[16px] border border-[rgba(0,136,255,0.26)] bg-white px-6 py-4 text-[16px] text-ink transition hover:border-[rgba(0,136,255,0.5)]"
                >
                  Все публикации автора
                  <ArrowUpRight className="size-5 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {detail?.experience && (
                <div className="flex min-h-[300px] flex-col justify-end rounded-card bg-ink p-7 text-paper lg:row-span-2 lg:min-h-full">
                  {/* 3D-иконка публикаций — макет 2695:19130 */}
                  <img
                    src="/images/faculty/icons/publications.webp"
                    alt=""
                    aria-hidden
                    loading="lazy"
                    className="mb-auto -mt-2 w-[84%] max-w-none origin-top-left rotate-[-10deg] select-none"
                  />
                  <span className="font-display mt-6 text-[40px] leading-none lg:text-[52px]">
                    {detail.experience.value}
                  </span>
                  <p className="mt-3 text-[14px] leading-snug text-paper/70">
                    {detail.experience.text}
                  </p>
                </div>
              )}
              {publications.length > 0
                ? featured.map((pub) => <PublicationCard key={pub.title} pub={pub} />)
                : detail?.works?.flatMap((w, i) => [
                    <Link
                      key={`t${i}`}
                      href={`/publications?q=${encodeURIComponent(surname)}`}
                      className="group flex min-h-[210px] flex-col justify-between rounded-card bg-ink p-7 text-paper transition-colors hover:bg-[#202026]"
                    >
                      <h3 className="font-display text-[17px] leading-snug">{w.title}</h3>
                      <ArrowUpRight className="size-6 self-end text-paper/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
                    </Link>,
                    <Link
                      key={`x${i}`}
                      href={`/publications?q=${encodeURIComponent(surname)}`}
                      className="group flex min-h-[210px] flex-col justify-between rounded-card bg-ink p-7 text-paper transition-colors hover:bg-[#202026]"
                    >
                      <h3 className="font-display text-[17px] leading-snug">{w.text}</h3>
                      <ArrowUpRight className="size-6 self-end text-paper/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
                    </Link>,
                  ])}
            </div>

            {rest.length > 0 && (
              <details className="group/more mt-5">
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-[16px] border border-[rgba(0,136,255,0.26)] bg-white px-6 py-4 text-[16px] text-ink transition hover:border-[rgba(0,136,255,0.5)] [&::-webkit-details-marker]:hidden">
                  <span className="group-open/more:hidden">
                    Ещё {rest.length} {plural(rest.length, ["публикация", "публикации", "публикаций"])}
                  </span>
                  <span className="hidden group-open/more:inline">Свернуть</span>
                  <ChevronDown className="size-5 text-primary transition-transform group-open/more:rotate-180" />
                </summary>
                <ol className="mt-5 divide-y divide-[#eceef2] rounded-card bg-white px-5 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:px-7">
                  {rest.map((pub) => (
                    <li key={pub.title}>
                      <PublicationRow pub={pub} />
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </section>
        )}
      </Container>
    </div>
  );
}
