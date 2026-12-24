import type { Metadata } from "next";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";

export const metadata: Metadata = {
  title: "Учебные планы",
  description:
    "Учебные планы кафедры ИУ-3 МГТУ им. Н.Э. Баумана: бакалавриат, магистратура, магистратура GameDev и аспирантура.",
};

type Plan = {
  level: string;
  program: string;
  duration: string;
  file: string;
  page: string;
};

// Файлы совпадают с планами на сайте кафедры iu3.bmstu.ru
const PLANS: Plan[] = [
  {
    level: "Бакалавриат",
    program: "Информационные системы и технологии",
    duration: "4 года, очно",
    file: "/docs/plan-bachelor.pdf",
    page: "/bachelor",
  },
  {
    level: "Магистратура",
    program: "Технологии разработки цифровых платформ",
    duration: "2 года, очно",
    file: "/docs/plan-master.pdf",
    page: "/master",
  },
  {
    level: "Магистратура GameDev",
    program: "Технологии разработки компьютерных игр",
    duration: "2 года, очно",
    file: "/docs/plan-gamedev.pdf",
    page: "/gamedev",
  },
  {
    level: "Аспирантура",
    program: "Научные специальности кафедры ИУ-3",
    duration: "3 года",
    file: "/docs/plan-aspirantura.pdf",
    page: "/aspirantura",
  },
];

/** Иконка PDF-документа — та же, что на карточках учебного процесса. */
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

export default function PlansPage() {
  return (
    <div className="bg-gray py-10 lg:pb-14 lg:pt-12">
      <Container>
        <BackLink label="назад" />

        <p className="font-display mt-8 text-[17px] leading-[1.3] text-muted lg:mt-10 lg:text-[20px]">
          Учебный процесс
        </p>
        <h1 className="font-display mt-2 text-[30px] leading-[1.3] sm:text-[38px] lg:text-[48px]">
          Учебные планы
        </h1>
        <p className="mt-4 max-w-[720px] text-[17px] leading-[1.2] text-ink lg:text-[20px]">
          Полный состав дисциплин по каждой ступени подготовки — с распределением
          по семестрам и зачётным единицам
        </p>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {PLANS.map((p) => (
            <div
              key={p.file}
              className="flex flex-col rounded-card bg-paper p-6 shadow-[0_5px_10px_rgba(72,78,94,0.08)] lg:p-7"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-ink text-paper">
                <PdfIcon className="size-[28px]" />
              </span>

              <h2 className="font-display mt-6 text-[20px] leading-[1.3] text-ink lg:text-[24px]">
                {p.level}
              </h2>
              <p className="mt-3 text-[17px] leading-[1.2] text-ink lg:text-[20px]">{p.program}</p>
              <p className="mt-2 text-[16px] leading-[1.2] text-muted">{p.duration}</p>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                <a
                  href={p.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display inline-flex h-[54px] items-center justify-center rounded-[16px] bg-primary px-6 text-[16px] text-white transition-colors hover:bg-primary-hover"
                >
                  Открыть план
                </a>
                <a
                  href={p.page}
                  className="group inline-flex h-[54px] items-center gap-2 rounded-[16px] border border-[rgba(0,136,255,0.26)] px-6 text-[16px] text-ink transition hover:border-[rgba(0,136,255,0.5)]"
                >
                  О программе
                  <ArrowUpRight className="size-[20px] text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
