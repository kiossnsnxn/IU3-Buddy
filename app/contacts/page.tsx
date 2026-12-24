import type { Metadata } from "next";
import { MapPin, Send, Play } from "lucide-react";
import { Container } from "../components/Container";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Контактная информация",
  description:
    "Контакты кафедры ИУ-3 МГТУ им. Н.Э. Баумана: адрес, телефон, e-mail, сотрудники, время работы, схема прохода и карта.",
};

const PHONE = "+7 (499) 263-62-86";
const FAX = "+7 (499) 267-65-37";
const TEL_HREF = `tel:${PHONE.replace(/[^\d+]/g, "")}`;

type Person = {
  name: string;
  role: string;
  email?: string;
  photo?: string;
};

const PEOPLE: Person[] = [
  {
    name: "Алфимцев Александр Николаевич",
    role: "Заведующий кафедрой, доктор технических наук, профессор",
    email: "iu3@bmstu.ru",
    photo: "alfimtsev",
  },
  {
    name: "Тихомирова Елизавета Алексеевна",
    role: "Заместитель заведующего кафедрой по учебно-методической работе",
    photo: "tihomirova",
  },
  {
    name: "Локтев Даниил Алексеевич",
    role: "Заместитель заведующего кафедрой по научной работе, доктор технических наук, профессор",
    email: "loktevdan@bmstu.ru",
    photo: "loktev",
  },
  {
    name: "Питикин Алексей Русланович",
    role: "Куратор программы «Шаг в будущее»",
  },
];

const mapHref =
  "https://yandex.ru/maps/?text=МГТУ им. Н.Э. Баумана, 2-я Бауманская улица, 5с1";

/** Светлая под-карточка контакта: подпись + значение (как в макете). */
function Field({
  label,
  value,
  href,
  accent,
}: {
  label: string;
  value: string;
  href?: string;
  accent?: boolean;
}) {
  const color = accent ? "text-primary" : "text-ink";
  const val = href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className={`font-bold ${color} transition-opacity hover:opacity-70`}
    >
      {value}
    </a>
  ) : (
    <span className={`font-bold ${color}`}>{value}</span>
  );
  return (
    <div className="rounded-2xl bg-gray px-5 py-3.5">
      <span className="text-[13px] text-ink/45">{label}</span>
      <div className="mt-1 text-[16px]">{val}</div>
    </div>
  );
}

/** Тёмная под-карточка контакта (для адресной карточки). */
function FieldDark({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  const val = href ? (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="font-bold text-paper transition-colors hover:text-primary"
    >
      {value}
    </a>
  ) : (
    <span className="font-bold text-paper">{value}</span>
  );
  return (
    <div className="rounded-2xl bg-[#38383d] px-5 py-4">
      <span className="text-[13px] text-paper/45">{label}</span>
      <div className="mt-1 text-[16px]">{val}</div>
    </div>
  );
}

/** Карточка сотрудника: роль, имя, фото слева и контакты-плитки справа. */
function PersonCard({ p }: { p: Person }) {
  return (
    <div className="rounded-card bg-white p-6 lg:p-7">
      <span className="text-[14px] leading-snug text-ink/75">{p.role}</span>
      <div className="mt-4 flex flex-col gap-5 sm:flex-row">
        <div className="sm:w-[44%]">
          <h3 className="font-display text-[19px] leading-tight text-ink">{p.name}</h3>
          {p.photo && (
            <div className="mt-4 overflow-hidden rounded-2xl">
              <img
                src={`/images/contacts/${p.photo}.webp`}
                alt={p.name}
                width={480}
                height={480}
                loading="lazy"
                className="aspect-square w-full object-cover object-top"
              />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-center gap-3">
          <Field label="Факс" value={FAX} />
          <Field label="Телефон" value={PHONE} href={TEL_HREF} />
          {p.email && (
            <Field label="E-mail" value={p.email} href={`mailto:${p.email}`} accent />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ContactsPage() {
  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>

        <h1 className="font-display mt-8 text-[19px] leading-tight sm:text-[40px] lg:text-[52px]">
          Контактная информация
        </h1>

        {/* Адресная карточка + первые два сотрудника */}
        <div className="mt-10 grid gap-5 lg:grid-cols-2 lg:items-stretch">
          {/* Почтовый адрес */}
          <div className="flex flex-col gap-4 rounded-card bg-ink p-6 text-paper lg:p-7">
            <div>
              <span className="text-[14px] text-paper/45">Почтовый адрес</span>
              <p className="mt-2 text-[18px] font-bold leading-snug">{SITE.address}</p>
            </div>
            <div className="overflow-hidden rounded-2xl">
              <img
                src="/images/contacts/building.webp"
                alt="Главный корпус МГТУ им. Н.Э. Баумана"
                width={700}
                height={437}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <FieldDark label="Телефон" value={PHONE} href={TEL_HREF} />
            <FieldDark label="E-mail" value={SITE.email} href={SITE.emailHref} />
            <FieldDark label="Факс" value={FAX} />
            <a
              href={SITE.socials.vk}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-[#38383d] px-5 py-4 transition-colors hover:bg-[#26262d]"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-white font-display text-[14px] text-ink">
                VK
              </span>
              <span className="text-[16px] font-bold text-paper">ИУ-3 в VK</span>
            </a>
          </div>

          {/* Заведующий + заместитель */}
          <div className="flex flex-col gap-5">
            <PersonCard p={PEOPLE[0]} />
            <PersonCard p={PEOPLE[1]} />
          </div>
        </div>

        {/* Остальные сотрудники */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <PersonCard p={PEOPLE[2]} />
          <PersonCard p={PEOPLE[3]} />
        </div>

        {/* Время работы / приёмная комиссия + соцсети / СМИ */}
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-card bg-white p-6 lg:p-7">
            <h3 className="font-display text-[18px] text-ink">Время работы</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-gray px-5 py-4 text-[15px] font-medium text-ink">
                ПН–ПТ: 10:00–18:00
              </div>
              <div className="rounded-2xl bg-gray px-5 py-4 text-[15px] font-medium text-ink">
                СБ: 10:00–16:00
              </div>
            </div>

            <h3 className="font-display mt-7 text-[18px] text-ink">Приёмная комиссия</h3>
            <div className="mt-4 rounded-2xl bg-gray px-5 py-4 text-[14px] leading-snug text-ink/70">
              {SITE.address}
            </div>
            <div className="mt-4 rounded-2xl bg-gray px-5 py-4">
              <a href={TEL_HREF} className="block text-[15px] font-medium text-ink hover:text-primary">
                {PHONE}
              </a>
              <a href={SITE.emailHref} className="mt-1 block text-[15px] font-medium text-ink hover:text-primary">
                {SITE.email}
              </a>
            </div>
          </div>

          <div className="rounded-card bg-white p-6 lg:p-7">
            <h3 className="font-display text-[18px] text-ink">Соцсети</h3>
            <div className="mt-4 flex gap-3">
              <a
                href={SITE.socials.vk}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ИУ-3 в VK"
                className="flex size-12 items-center justify-center rounded-full bg-primary font-display text-[15px] text-white transition-transform hover:-translate-y-0.5"
              >
                VK
              </a>
              <a
                href={SITE.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ИУ-3 в Telegram"
                className="flex size-12 items-center justify-center rounded-full bg-primary text-white transition-transform hover:-translate-y-0.5"
              >
                <Send className="size-5" />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ИУ-3 на YouTube"
                className="flex size-12 items-center justify-center rounded-full bg-primary text-white transition-transform hover:-translate-y-0.5"
              >
                <Play className="size-4 fill-current" />
              </a>
            </div>

            <h3 className="font-display mt-7 text-[18px] text-ink">Для запросов СМИ</h3>
            <div className="mt-4 rounded-2xl bg-gray px-5 py-4">
              <a href={SITE.emailHref} className="text-[15px] font-medium text-ink hover:text-primary">
                {SITE.email}
              </a>
            </div>
          </div>
        </div>

        {/* Схема прохода */}
        <section className="mt-16">
          <h2 className="font-display text-[24px] lg:text-[32px]">Схема прохода к кафедре</h2>
          <p className="mt-3 text-[16px] font-bold text-ink">Главный корпус, южное крыло, 5-й этаж</p>
          <div className="mt-8 overflow-hidden rounded-card border border-ink/10 bg-gray">
            <img
              src="/images/contacts/scheme.webp"
              alt="Схема прохода к кафедре ИУ-3: подняться на 2-й, затем на 4-й и 5-й этаж"
              className="w-full"
              loading="lazy"
            />
          </div>
        </section>

        {/* Мы на картах */}
        <section className="mt-16">
          <h2 className="font-display text-[24px] lg:text-[32px]">Мы на картах</h2>
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative mt-8 block overflow-hidden rounded-card border border-ink/10"
          >
            {/* На мобильном карта вытянута по вертикали, как в макете 2930:19886 */}
            <img
              src="/images/contacts/map.webp"
              alt="Карта расположения МГТУ им. Н.Э. Баумана"
              className="h-[520px] w-full object-cover object-center sm:h-auto sm:object-fill"
              loading="lazy"
            />
            {/* Карточка с адресом и фото главного корпуса: на мобильном сверху,
                на широком экране — по центру карты */}
            <span className="pointer-events-none absolute inset-x-0 top-7 flex justify-center sm:inset-0 sm:top-0 sm:items-center">
              <span className="w-[clamp(180px,76%,300px)] overflow-hidden rounded-2xl bg-ink p-2.5 shadow-[0_18px_50px_-12px_rgba(26,26,31,0.5)] sm:w-[clamp(180px,38%,300px)] sm:p-1.5">
                <span className="mb-2 block px-1 text-[13px] leading-snug text-paper sm:hidden">
                  г. Москва, 2-я Бауманская д. 5
                </span>
                <span className="block overflow-hidden rounded-xl">
                  <img src="/images/contacts/building.webp" alt="" className="w-full" />
                </span>
              </span>
            </span>
            {/* Кнопка перехода в Яндекс.Карты */}
            <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-[14px] font-medium text-white shadow-lg transition-transform group-hover:-translate-y-0.5">
              <MapPin className="size-4" /> Открыть в Яндекс.Картах
            </span>
          </a>
        </section>
      </Container>
    </div>
  );
}
