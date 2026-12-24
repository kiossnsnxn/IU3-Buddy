import type { Metadata } from "next";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { PUBLICATIONS, PUBLICATION_YEARS } from "@/lib/publications";
import { PublicationsList } from "./PublicationsList";

export const metadata: Metadata = {
  title: "Публикации",
  description:
    "Научные публикации сотрудников кафедры ИУ-3 «Информационные системы и телекоммуникации» МГТУ им. Н.Э. Баумана.",
};

export default function PublicationsPage() {
  return (
    <div className="bg-gray overflow-x-clip py-10 lg:pb-14 lg:pt-12">
      <Container>
        <BackLink href="/faculty" label="назад" />

        <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:mt-10 lg:text-[20px]">
          Наука кафедры
        </p>
        <h1 className="font-display mt-2 text-[30px] leading-[1.3] sm:text-[38px] lg:text-[48px]">
          Публикации
        </h1>
        <p className="mt-4 max-w-[720px] text-[17px] leading-[1.2] text-ink lg:text-[20px]">
          Статьи сотрудников кафедры в научных журналах и сборниках — {PUBLICATIONS.length}{" "}
          работ с {PUBLICATION_YEARS[PUBLICATION_YEARS.length - 1]} года
        </p>

        <PublicationsList publications={PUBLICATIONS} years={PUBLICATION_YEARS} />
      </Container>
    </div>
  );
}
