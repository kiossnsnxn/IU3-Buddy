import Link from "next/link";
import { ArrowUpRight } from "../icons/ArrowUpRight";
import { Container } from "../Container";
import { SectionHeading } from "../SectionHeading";

/** Иконка PDF-документа (как в макете): белый лист с загнутым углом и «PDF». */
function PdfIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M7 3.5h8L21.5 10v12.5a2 2 0 0 1-2 2h-12.5a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2z"
        fill="currentColor"
      />
      <path d="M15 3.5V10h6.5" stroke="#1a1a1f" strokeWidth="1.3" strokeLinejoin="round" />
      <text x="13.2" y="19.6" textAnchor="middle" fontSize="6.2" fontWeight="800" fill="#1a1a1f">
        PDF
      </text>
    </svg>
  );
}

type EduCard = {
  title: string;
  lines: string[];
  href: string;
  action: "pdf" | "arrow";
  /** Учебный план — открывается по клику на значок PDF */
  plan?: string;
};

const CARDS: EduCard[] = [
  {
    title: "Бакалавриат",
    lines: ["«Информационные системы и технологии»", "Срок обучения: 4 года (очно)"],
    href: "/bachelor",
    action: "pdf",
    plan: "/docs/plan-bachelor.pdf",
  },
  {
    title: "Магистратура",
    lines: ["«Информационные системы и технологии»", "Срок обучения: 2 года (очно)"],
    href: "/master",
    action: "pdf",
    plan: "/docs/plan-master.pdf",
  },
  {
    title: "Аспирантура",
    lines: ["Научные специальности кафедры ИУ-3", "Срок обучения: 3 года"],
    href: "/aspirantura",
    action: "pdf",
    plan: "/docs/plan-aspirantura.pdf",
  },
  {
    title: "Студентам",
    lines: [
      "Полезные ресурсы и учебный процесс",
      "Актуальное расписание занятий и сессий",
      "Графики консультаций преподавателей",
    ],
    href: "/schedule",
    action: "arrow",
  },
];

// Вертикальное смещение «лесенкой» (только на десктопе): Аспирантура выше всех
const OFFSET = ["lg:translate-y-8", "lg:translate-y-16", "lg:translate-y-0", "lg:translate-y-16"];

function Card({ card, className = "" }: { card: EduCard; className?: string }) {
  return (
    // Ссылка-подложка ведёт на страницу программы, а значок PDF — отдельная
    // ссылка на учебный план, поэтому вложенных <a> здесь нет.
    <div
      className={`group relative flex min-h-[300px] flex-col overflow-hidden rounded-card bg-ink p-6 text-paper transition-colors hover:bg-[#202026] lg:min-h-[350px] ${className}`}
    >
      {/* Подложка-ссылка лежит НАД содержимым: иначе текст карточки
          перехватывает клик и ссылка не срабатывает. Значок PDF выше неё. */}
      <Link href={card.href} className="absolute inset-0 z-20" aria-label={card.title} />

      <h3 className="font-display relative z-10 text-[20px]">{card.title}</h3>

      {/* Текст по центру свободной высоты — тогда во всех карточках он на одной
          линии независимо от числа строк. pb-16 оставляет место бейджу снизу. */}
      <div className="relative z-10 flex flex-1 items-center pb-16 pt-6">
        {card.action === "arrow" ? (
          <ul className="list-disc space-y-1 pl-5 text-[17px] leading-[1.2] text-paper lg:text-[20px]">
            {card.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        ) : (
          <div className="space-y-0.5 text-[17px] leading-[1.2] text-paper lg:text-[20px]">
            {card.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        )}
      </div>

      {card.action === "pdf" && card.plan ? (
        <a
          href={card.plan}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Учебный план: ${card.title} (PDF)`}
          className="absolute bottom-5 right-5 z-30 flex size-14 items-center justify-center rounded-full bg-[#2b2b31] text-paper/80 transition-colors hover:bg-primary hover:text-white group-hover:bg-primary group-hover:text-white"
        >
          <PdfIcon className="size-[28px]" />
        </a>
      ) : (
        <span className="absolute bottom-5 right-5 z-10 flex size-14 items-center justify-center rounded-full bg-[#2b2b31] text-paper/80 transition-colors group-hover:bg-primary group-hover:text-white">
          <ArrowUpRight className="size-[26px]" />
        </span>
      )}
    </div>
  );
}

export function EducationProcess() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <SectionHeading>Учебный процесс</SectionHeading>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
          {CARDS.map((card, i) => (
            <div key={card.title} className={`relative ${OFFSET[i]}`}>
              {/* Синяя карточка-подложка под наклоном за «Бакалавриатом» */}
              {i === 0 && (
                <span
                  className="absolute inset-0 -z-10 rounded-card bg-primary -translate-x-1 translate-y-2 rotate-6 lg:-translate-x-2"
                  aria-hidden
                />
              )}
              {/* Наклоны карточек: на мобильном первые две под углом, как в макете */}
              <Card
                card={card}
                className={
                  i === 0 ? "-rotate-3" : i === 1 ? "rotate-2 lg:rotate-0" : ""
                }
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
