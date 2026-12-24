import Link from "next/link";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { projectHref, type Project } from "@/lib/projects";

/** Карточка проекта: обложка, название, подзаголовок. Вся карточка — ссылка. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={projectHref(project)}
      className="group flex flex-col gap-4 rounded-[28px] bg-paper p-3 shadow-[0_6px_20px_-8px_rgba(72,78,94,0.18)] transition hover:shadow-[0_10px_28px_-10px_rgba(42,99,246,0.35)] active:scale-[0.99] sm:p-4"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-gray">
        <img
          src={project.cover.src}
          alt={project.title}
          width={project.cover.width}
          height={project.cover.height}
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          style={project.coverPosition ? { objectPosition: project.coverPosition } : undefined}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 px-2 pb-3 sm:px-3">
        <h3 className="font-display flex items-start justify-between gap-3 text-[18px] leading-[1.3] text-ink lg:text-[20px]">
          {project.title}
          <ArrowUpRight className="mt-0.5 size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </h3>
        <p className="text-[15px] leading-snug text-ink/60">{project.subtitle}</p>
      </div>
    </Link>
  );
}
