import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "../../components/icons/ArrowUpRight";
import { Container } from "../../components/Container";
import { BackLink } from "../../components/BackLink";
import { PROJECTS, PROJECT_PAGES } from "@/lib/projects";
import { ProjectCard } from "../ProjectCard";

export function generateStaticParams() {
  return PROJECT_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECT_PAGES.find((p) => p.slug === slug);
  return {
    title: project ? project.title : "Проект кафедры",
    description: project ? `${project.subtitle}. ${project.details[0]}` : undefined,
  };
}

/** Домен ссылки без www — подпись под названием, как в приложении. */
function host(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECT_PAGES.find((p) => p.slug === slug);
  if (!project) notFound();

  // Три следующих проекта по кругу — у каждой страницы свой набор
  const at = PROJECTS.findIndex((p) => p.slug === project.slug);
  const others = [1, 2, 3].map((k) => PROJECTS[(at + k) % PROJECTS.length]);

  return (
    <div className="bg-gray pb-16 lg:pb-24">
      {/* Тёмный герой — как на странице «Нейро-квеста» */}
      <section className="bg-ink pb-10 pt-8 text-paper lg:pb-14 lg:pt-12">
        <Container>
          <BackLink href="/projects" dark />
          <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:mt-10 lg:text-[20px]">
            Проект кафедры
          </p>
          <h1 className="font-display mt-3 max-w-[900px] text-[30px] leading-[1.2] sm:text-[38px] lg:text-[48px]">
            {project.title}
          </h1>
          <p className="mt-5 max-w-[860px] text-[17px] leading-[1.25] text-muted lg:text-[20px]">
            {project.subtitle}
          </p>
        </Container>
      </section>

      <Container>
        <div className="mt-8 overflow-hidden rounded-[24px] lg:mt-12 lg:rounded-[34px]">
          <img
            src={project.cover.src}
            alt={project.title}
            width={project.cover.width}
            height={project.cover.height}
            fetchPriority="high"
            className="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:aspect-[21/9]"
          />
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-16">
          <section>
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">О проекте</h2>
            <div className="mt-6 flex max-w-[760px] flex-col gap-5 text-[16px] leading-relaxed text-ink/80 lg:text-[18px]">
              {project.details.map((d, i) => (
                <p key={i}>{d}</p>
              ))}
            </div>
          </section>

          {project.facts.length > 0 && (
            <dl className="flex flex-col gap-5 rounded-[24px] bg-paper p-6 lg:p-8">
              {project.facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-1.5">
                  <dt className="text-[14px] leading-snug text-muted">{f.label}</dt>
                  <dd className="text-[16px] font-bold leading-snug text-ink lg:text-[17px]">
                    {f.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {project.gallery.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">Фото</h2>
            {/* Колонки сохраняют пропорции кадров: в галерее есть и вертикальные снимки */}
            <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
              {project.gallery.map((ph) => (
                <figure key={ph.src} className="mb-5 break-inside-avoid">
                  <a
                    href={ph.src}
                    target="_blank"
                    rel="noopener"
                    className="block overflow-hidden rounded-[20px] bg-paper"
                  >
                    <img
                      src={ph.src}
                      alt={ph.caption}
                      width={ph.width}
                      height={ph.height}
                      loading="lazy"
                      className="h-auto w-full transition-transform duration-500 hover:scale-[1.02]"
                    />
                  </a>
                  <figcaption className="mt-3 px-1 text-[14px] leading-snug text-ink/60 lg:text-[15px]">
                    {ph.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {project.links.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">Подробнее</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {project.links.map((l) => (
                <li key={l.url}>
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener"
                    className="group flex h-full items-start justify-between gap-4 rounded-[20px] bg-paper px-6 py-5 transition-colors hover:bg-white"
                  >
                    <span>
                      <span className="block text-[16px] font-bold leading-snug text-ink lg:text-[17px]">
                        {l.title}
                      </span>
                      <span className="mt-1.5 block text-[14px] text-muted">{host(l.url)}</span>
                    </span>
                    <ArrowUpRight className="mt-0.5 size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-16 lg:mt-24">
          <h2 className="font-display text-[26px] leading-tight lg:text-[34px]">Другие проекты</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
