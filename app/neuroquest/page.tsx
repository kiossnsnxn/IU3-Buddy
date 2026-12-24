import type { Metadata } from "next";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { NEURO_SHOTS } from "@/lib/neuroquest";
import { NeuroGallery } from "./NeuroGallery";

export const metadata: Metadata = {
  title: "Нейро-квест",
  description:
    "Проект кафедры ИУ-3: кадры с камеры в холле кафедры обрабатываются в реальном времени и превращаются нейросетью в комиксы.",
};

export default function NeuroQuestPage() {
  return (
    <div className="bg-gray pb-10 lg:pb-14">
      <section className="bg-ink pb-10 pt-8 text-paper lg:pb-14 lg:pt-12">
        <Container>
          <BackLink href="/projects" label="назад" dark />
          <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:mt-10 lg:text-[20px]">
            Проект студентов кафедры
          </p>
          <h1 className="font-display mt-3 text-[30px] leading-[1.3] sm:text-[38px] lg:text-[48px]">
            Нейро-квест
          </h1>
          <p className="mt-5 max-w-[860px] text-[17px] leading-[1.2] text-muted lg:text-[20px]">
            Вот что сейчас происходит на кафедре. Эти изображения получены с IP-видеокамеры,
            установленной в холле кафедры, обработаны в реальном времени и превращены
            нейросетью в комиксы
          </p>
        </Container>
      </section>

      <Container>
        <NeuroGallery shots={NEURO_SHOTS} />
      </Container>
    </div>
  );
}
