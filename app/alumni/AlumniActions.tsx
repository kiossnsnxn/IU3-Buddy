import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  FileText,
  Globe,
  HandHeart,
  Landmark,
  Mail,
  Mic,
  Search,
  Send,
  Sparkles,
  UserPlus,
  Users,
  Cog,
} from "lucide-react";
import { ALUMNI_LINKS, MEETINGS, alumniMail, nextMeetingYear } from "./links";
import { RecommendForm } from "./RecommendForm";

/** Светлая карточка действия: иконка, заголовок, пояснение и кнопки — как в приложении. */
function ActionCard({
  icon,
  title,
  text,
  className = "",
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-5 rounded-card bg-paper p-6 lg:p-8 ${className}`}>
      <div className="flex items-start gap-4">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-primary"
          aria-hidden
        >
          {icon}
        </span>
        <div>
          <h3 className="font-display text-[20px] leading-tight text-ink lg:text-[22px]">{title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/55">{text}</p>
        </div>
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

/** Кнопка внутри карточки: основная — синяя, второстепенная — белая. */
function ActionButton({
  href,
  children,
  primary = true,
  external = true,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`flex flex-1 items-center justify-center gap-2 rounded-[14px] px-4 py-3 text-[15px] font-semibold transition-colors ${
        primary
          ? "bg-primary text-white hover:bg-primary-hover"
          : "bg-white text-primary hover:bg-white/70"
      }`}
    >
      {children}
    </a>
  );
}

/** Готовые письма на кафедру: тема и заготовка текста уже заполнены. */
const STUDENT_OFFERS = [
  {
    icon: <Briefcase className="size-4" />,
    title: "Стажировка или вакансия",
    subject: "Стажировка для студентов ИУ3",
    body: "Здравствуйте! Я выпускник ИУ3 и хочу предложить студентам кафедры стажировку или вакансию.\n\nКомпания: \nПозиция и требования: \nКонтакт для связи: ",
  },
  {
    icon: <Mic className="size-4" />,
    title: "Гостевая лекция или мастер-класс",
    subject: "Гостевая лекция для студентов ИУ3",
    body: "Здравствуйте! Я выпускник ИУ3 и готов провести для студентов лекцию или мастер-класс.\n\nТема: \nКомпания и должность: \nКонтакт для связи: ",
  },
  {
    icon: <FileText className="size-4" />,
    title: "Руководство или рецензия диплома",
    subject: "Руководство дипломными работами ИУ3",
    body: "Здравствуйте! Я выпускник ИУ3 и готов руководить дипломными работами или рецензировать их.\n\nОбласть: \nКомпания и должность: \nКонтакт для связи: ",
  },
];

const BROTHERHOOD = [
  {
    icon: <Users className="size-4" />,
    text: "Программа наставничества: выпускники-менторы помогают студентам и молодым специалистам",
  },
  {
    icon: <Cog className="size-4" />,
    text: "Политехническое общество выпускников: референс-визиты на предприятия и профессиональные встречи",
  },
  {
    icon: <Globe className="size-4" />,
    text: "Встречи бауманцев по всему миру: в 2026 году первая конференция выпускников в Ташкенте",
  },
  {
    icon: <Building2 className="size-4" />,
    text: "Компании выпускников могут использовать знак «Бауманское братство» за символический 1 ₽ в год",
  },
];

/** Раздел «Выпускникам ИУ3» — те же карточки и в том же порядке, что во вкладке приложения. */
export function AlumniActions() {
  const next = nextMeetingYear();

  return (
    <section className="mt-16 lg:mt-24">
      <h2 className="font-display text-[26px] leading-tight lg:text-[36px]">Выпускникам ИУ3</h2>

      <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-5">
        {/* Встреча выпускников МГТУ */}
        <div className="flex flex-col gap-4 rounded-card bg-primary p-6 text-white lg:p-8">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-white/85">
            <Sparkles className="size-4" aria-hidden />
            Раз в год · после Дня космонавтики
          </p>
          <h3 className="font-display text-[24px] leading-tight lg:text-[28px]">
            Встреча выпускников МГТУ
          </h3>
          <p className="text-[15px] leading-relaxed text-white/90">
            Каждую весну в субботу после 12 апреля выпускники всех поколений собираются вместе в Бауманке: экскурсии, лекции, карьерная секция и мастер-классы для детей.
          </p>
          <ul className="flex flex-wrap gap-2">
            {MEETINGS.map((m) => (
              <li key={m.year} className="rounded-[12px] bg-white/15 px-3 py-2">
                <span className="block text-[15px] font-semibold">{m.date}</span>
                <span className="block text-[12px] text-white/75">{m.year}</span>
              </li>
            ))}
            <li className="rounded-[12px] bg-white px-3 py-2 text-primary">
              <span className="block text-[15px] font-semibold">Апрель</span>
              <span className="block text-[12px] opacity-75">{next} · скоро</span>
            </li>
          </ul>
          <div className="mt-auto flex pt-2">
            <ActionButton href={ALUMNI_LINKS.meeting} primary={false}>
              Подробнее о встрече
              <ArrowUpRight className="size-4" aria-hidden />
            </ActionButton>
          </div>
        </div>

        {/* Чат выпускников ИУ3 */}
        <a
          href={ALUMNI_LINKS.iu3Chat}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col gap-5 rounded-card bg-gradient-to-br from-[#2aabee] to-[#229ed9] p-6 text-white lg:p-8"
        >
          <div className="flex items-center gap-4">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-[#229ed9]"
              aria-hidden
            >
              <Send className="size-5 -rotate-[8deg]" />
            </span>
            <div>
              <h3 className="font-display text-[20px] leading-tight lg:text-[22px]">
                Чат выпускников ИУ3
              </h3>
              <p className="mt-1 text-[14px] text-white/85">Группа в Telegram</p>
            </div>
          </div>
          <span className="mt-auto flex items-center justify-center rounded-[14px] bg-white px-4 py-3 text-[15px] font-semibold text-[#229ed9] transition-opacity group-hover:opacity-90">
            Вступить в чат
          </span>
        </a>

        {/* Наставничество */}
        <ActionCard
          icon={<HandHeart className="size-5" />}
          title="Наставничество"
          text="Программа Центра выпускников: наставники-выпускники помогают студентам и молодым специалистам строить карьеру. Стать наставником может любой выпускник. Найти наставника можно, если вы окончили вуз меньше трёх лет назад."
        >
          <div className="flex gap-2">
            <ActionButton href={ALUMNI_LINKS.mentorForm}>
              <UserPlus className="size-4" aria-hidden />
              Стать
            </ActionButton>
            <ActionButton href={ALUMNI_LINKS.menteeForm} primary={false}>
              <Search className="size-4" aria-hidden />
              Найти
            </ActionButton>
          </div>
        </ActionCard>

        {/* Помощь студентам: готовые письма */}
        <ActionCard
          icon={<Users className="size-5" />}
          title="Помощь студентам"
          text="Опыт выпускников очень ценен для студентов. Выберите, чем готовы помочь, и письмо на кафедру будет уже заполнено."
        >
          <ul className="divide-y divide-ink/8 rounded-[16px] bg-white px-4">
            {STUDENT_OFFERS.map((o) => (
              <li key={o.subject}>
                <a
                  href={alumniMail(o.subject, o.body)}
                  className="flex items-center gap-3 py-3.5 text-[15px] text-ink transition-colors hover:text-primary"
                >
                  <span className="text-primary" aria-hidden>
                    {o.icon}
                  </span>
                  <span className="flex-1">{o.title}</span>
                  <Mail className="size-4 text-ink/35" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </ActionCard>

        {/* Помощь кафедре */}
        <ActionCard
          className="lg:col-span-2"
          icon={<Landmark className="size-5" />}
          title="Помощь кафедре"
          text="Например, передать оборудование для лабораторий, провести хакатон или олимпиаду, поддержать студенческий проект или начать совместное исследование."
        >
          <div className="flex lg:max-w-[360px]">
            <ActionButton
              external={false}
              href={alumniMail(
                "Поддержка кафедры ИУ3",
                "Здравствуйте! Я выпускник ИУ3 и хочу помочь кафедре.\n\nЧем могу помочь (оборудование, проект, исследование и т. п.): \nКомпания и должность: \nКонтакт для связи: "
              )}
            >
              <Mail className="size-4" aria-hidden />
              Написать на кафедру
            </ActionButton>
          </div>
        </ActionCard>

        {/* Рекомендация на Доску почёта */}
        <RecommendForm />

        {/* Бауманское братство */}
        <div className="flex flex-col gap-6 rounded-card bg-ink p-6 text-paper lg:col-span-2 lg:p-8">
          <div>
            <h3 className="font-display text-[22px] leading-tight lg:text-[26px]">Бауманское братство</h3>
            <p className="mt-2 max-w-[720px] text-[15px] leading-relaxed text-paper/70">
              Сообщество выпускников МГТУ, которое объединяет Центр выпускников. Бауманец раз, бауманец навсегда.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {BROTHERHOOD.map((p) => (
              <li key={p.text} className="flex gap-3 text-[14px] leading-snug text-paper/85">
                <span className="mt-0.5 shrink-0 text-light-blue" aria-hidden>
                  {p.icon}
                </span>
                {p.text}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {[
              ["Центр выпускников", ALUMNI_LINKS.center],
              ["Telegram", ALUMNI_LINKS.centerTelegram],
              ["VK", ALUMNI_LINKS.centerVK],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-ink transition-colors hover:bg-white/80"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
