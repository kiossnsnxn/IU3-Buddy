import type { Metadata } from "next";
import { Container } from "../components/Container";
import { PROJECTS } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";

export const metadata: Metadata = {
  title: "Проекты",
  description:
    "Проекты кафедры ИУ-3: лаборатория «Аврора», компьютерное зрение, GameDev, встраиваемые системы, студенческие победы и нейро-квест.",
};

export default function ProjectsPage() {
  return (
    <div className="bg-gray py-10 lg:py-16">
      <Container>
        <h1 className="font-display text-[32px] leading-[1.08] sm:text-[44px] lg:text-[54px]">
          Проекты
        </h1>
        <p className="mt-4 max-w-[640px] text-[16px] leading-snug text-ink/60 lg:mt-6 lg:text-[18px]">
          Лаборатории, исследования и разработки студентов и преподавателей кафедры
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Container>
    </div>
  );
}
