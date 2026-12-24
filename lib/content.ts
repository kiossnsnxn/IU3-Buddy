/**
 * Контент главной страницы кафедры ИУ-3.
 * Тексты взяты дословно из макета Figma. Правьте здесь — разметка подхватит.
 */

export const HERO = {
  title: "Растим тех, кто будет проектировать IT инфраструктуру будущего",
  subtitle: "Создаём специалистов, способных вести сложные технические проекты",
  primary: { label: "Выбрать направление", href: "/directions" },
  secondary: { label: "Стеки технологий", href: "/stacks" },
};

export const WELCOME = {
  title: "Добро пожаловать на кафедру ИУ-3 «Информационные системы и телекоммуникации»",
  text: "Сети, системы, данные — всё начинается здесь. Твой путь в большую IT-индустрию стартует на этой кафедре.",
};

export type Stat = { value: string; text: string };

export const STATS: Stat[] = [
  { value: "60", text: "лет кафедра ИУ-3 осуществляет подготовку профильных специалистов" },
  {
    value: "75%",
    text: "выпускников строят карьеру по профилю в крупнейших технологических компаниях, таких как Яндекс, Ростелеком, Сбер и другие",
  },
  {
    value: "100+",
    text: "человек в среднем кафедра ежегодно выпускает суммарно по программам высшего образования",
  },
  {
    value: "54",
    text: "бюджетных места на бакалавриате по направлению подготовки «Информационные системы и технологии»",
  },
];

export type Program = {
  level: string;
  title: string;
  duration: string;
  href: string;
};

/** Учебный процесс — программы подготовки. */
export const PROGRAMS: Program[] = [
  { level: "Бакалавриат", title: "Информационные системы и технологии", duration: "4 года", href: "/bachelor" },
  { level: "Магистратура", title: "Технологии разработки компьютерных игр (GameDev)", duration: "2 года", href: "/master" },
  { level: "Аспирантура", title: "Научная подготовка", duration: "3 года", href: "/directions" },
  { level: "Магистратура", title: "Технологии разработки цифровых платформ", duration: "2 года", href: "/master" },
];

export type NewsItem = { date: string; title: string };

export const NEWS: NewsItem[] = [
  { date: "12 мая 2026", title: "Визит делегации МГТУ им. Н.Э. Баумана в Республику Узбекистан" },
  { date: "22 мая 2026", title: "В МГТУ им. Н.Э. Баумана прошёл фестиваль студенческих ИТ-проектов" },
  {
    date: "24 мая 2026",
    title: "Университеты должны формировать культуру использования ИИ: позиция Бауманки представлена в ООН",
  },
];

export type Track = { title: string; icon: string };

/** Топ карьерных треков (icon — ключ из app/components/icons). */
export const TRACKS: Track[] = [
  { title: "ML / AI Engineer", icon: "ai" },
  { title: "Сетевой инженер", icon: "network" },
  { title: "Computer Vision Specialist", icon: "vision" },
  { title: "Специалист по ИБ", icon: "security" },
  { title: "Архитектор ИС", icon: "architecture" },
  { title: "GameDev Developer", icon: "gamedev" },
  { title: "Fullstack-разработчик", icon: "fullstack" },
  { title: "Data Scientist", icon: "data" },
];

/** Компании-работодатели выпускников (логотипы в /public/images/companies/). */
export const COMPANIES: string[] = [
  "Сбер",
  "Газпром",
  "Яндекс",
  "VK",
  "Ростелеком",
  "Альфа-Банк",
  "Тинькофф",
  "Лаборатория Касперского",
  "МТС",
];

export type Direction = {
  level: string;
  text: string;
  href: string;
  tone: "dark" | "blue" | "light";
};

/** Основные направления. */
export const DIRECTIONS: Direction[] = [
  { level: "Бакалавриат", text: "«Информационные системы и технологии». Срок обучения: 4 года (очно)", href: "/bachelor", tone: "dark" },
  { level: "Магистратура", text: "«Информационные системы и технологии». Срок обучения: 2 года (очно)", href: "/master", tone: "blue" },
  { level: "Аспирантура", text: "Научные специальности кафедры ИУ-3. Срок обучения: 3 года", href: "/directions", tone: "dark" },
  { level: "Студентам", text: "Полезные ресурсы и учебный процесс, актуальное расписание занятий и сессий, графики консультаций преподавателей", href: "/faculty", tone: "light" },
];

export type Person = {
  name: string;
  role: string;
  slug: string;
};

export const FACULTY_INTRO =
  "В составе кафедры ИУ-3 — опытная профессура с докторскими степенями, молодые и перспективные доценты — кандидаты наук, старшие преподаватели, ассистенты и аспиранты. Большинство сотрудников являются выпускниками МГТУ, в том числе — нашей кафедры.";

export const FACULTY: Person[] = [
  { name: "Алфимцев А.Н.", role: "Заведующий кафедрой, доктор технических наук", slug: "alfimcev" },
  { name: "Тихомирова Е.А.", role: "Зам. зав. кафедрой по учебно-методической работе, доцент", slug: "tihomirova" },
  { name: "Локтев Д.А.", role: "Зам. зав. кафедрой по научной работе, профессор, д.т.н.", slug: "loktev" },
  { name: "Алимкина М.Л.", role: "Ведущий инженер", slug: "alimkina" },
  { name: "Амурский В.Б.", role: "Доцент, кандидат технических наук", slug: "amurskiy" },
];
