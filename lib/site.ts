/**
 * Глобальная конфигурация сайта кафедры ИУ3:
 * навигация и контактные данные. Контакты вынесены сюда, чтобы
 * легко править в одном месте (используются в Header и Footer).
 *
 * TODO(контакты): сверьте телефоны/почту с актуальными данными кафедры —
 * значения ниже взяты из общедоступных данных МГТУ и макета.
 */

/** Ссылка на подачу документов через кабинет абитуриента (Приёмная комиссия МГТУ). */
export const PRIEM_URL = "https://priem.bmstu.ru/login?destination=%252F";

export const SITE = {
  name: "Кафедра ИУ-3",
  fullName: "Информационные системы и телекоммуникации",
  university: "МГТУ им. Н.Э. Баумана",
  // Контакты из макета (футер экрана «Лаборатория кафедры»)
  address: "105005, г. Москва, 2-я Бауманская ул., д. 5, МГТУ им. Н.Э. Баумана, кафедра ИУ-3",
  phone: "+7 (499) 263-62-86",
  phoneHref: "tel:+74992636286",
  fax: "+7 (499) 267-65-37",
  email: "iu3@bmstu.ru",
  emailHref: "mailto:iu3@bmstu.ru",
  socials: {
    telegram: "https://t.me/iu3bmstu",
    vk: "https://vk.com/iu3bmstu",
  },
} as const;

export type NavChild = { label: string; href: string };
export type NavItem = {
  label: string;
  href: string;
  /** ключ иконки (см. MENU_ICONS в Header) */
  icon?: string;
  /** вложенные подпункты (показываются под заголовком в меню) */
  children?: NavChild[];
};

/**
 * Главное меню (выпадающая панель в Header) — пункты, подпункты и иконки как в макете.
 * На десктопе первые 5 пунктов идут в левую колонку, остальные — в правую.
 * Пункты без отдельной страницы пока ведут на ближайший раздел.
 */
export const NAV: NavItem[] = [
  { label: "Главная", href: "/", icon: "home", children: [{ label: "Стеки технологий", href: "/stacks" }] },
  { label: "IU3 Buddy", href: "/buddy", icon: "buddy" },
  {
    label: "Поступающим",
    href: "/directions",
    icon: "applicant",
    children: [
      { label: "Бакалавриат", href: "/bachelor" },
      { label: "Бакалавриат FinTech", href: "/fintech" },
      { label: "Магистратура", href: "/master" },
      { label: "Магистратура GameDev", href: "/gamedev" },
      { label: "Аспирантура", href: "/aspirantura" },
    ],
  },
  {
    label: "Преподаватели",
    href: "/faculty",
    icon: "faculty",
    children: [
      { label: "Легенды кафедры", href: "/legends" },
      { label: "Выдающиеся выпускники", href: "/alumni" },
    ],
  },
  {
    label: "События кафедры",
    href: "/afisha",
    icon: "events",
    children: [
      { label: "Расписание", href: "/schedule" },
      { label: "Афиши", href: "/afisha" },
    ],
  },
  { label: "Лаборатории", href: "/labs", icon: "labs" },
  { label: "История", href: "/history", icon: "history" },
  { label: "Учебные планы", href: "/plans", icon: "plans" },
  { label: "Мы в СМИ", href: "/media", icon: "media", children: [{ label: "Новости", href: "/news" }] },
  { label: "Проекты студентов", href: "/projects", icon: "quest", children: [{ label: "Нейро-квесты", href: "/projects" }] },
  { label: "Контакты", href: "/contacts", icon: "contacts" },
];
