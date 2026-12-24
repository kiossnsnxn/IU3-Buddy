/** Ссылки раздела — те же, что в приложении (AlumniLinks в iu3-ios). */
export const ALUMNI_LINKS = {
  iu3Chat: "https://t.me/+s6CWdskB8M9iMGVi",
  meeting: "https://alumni.bmstu.ru/alumni-meeting/",
  center: "https://alumni.bmstu.ru/",
  centerTelegram: "https://t.me/alumnibmstu",
  centerVK: "https://vk.com/alumnibmstu",
  /** Анкеты программы наставничества Центра выпускников */
  mentorForm: "https://forms.yandex.ru/u/64d33427d046882a09f0712f/",
  menteeForm: "https://forms.yandex.ru/u/6a54ae1990fa7b002f29d99e",
};

/** Почта кафедры и куратор приложения — адресаты писем выпускников. */
export const ALUMNI_RECIPIENTS = ["iu3@bmstu.ru", "albert@bmstu.ru"];

/** Письмо на кафедру с готовой темой и заготовкой текста. */
export function alumniMail(subject: string, body: string) {
  return `mailto:${ALUMNI_RECIPIENTS.join(",")}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Прошедшие встречи выпускников, по хронологии. */
export const MEETINGS = [
  { year: 2025, date: "19 апреля" },
  { year: 2026, date: "18 апреля" },
];

/** Встреча — в субботу после Дня космонавтики (12 апреля), по Москве. */
function meetingDate(year: number) {
  const d = new Date(Date.UTC(year, 3, 12));
  const shift = (6 - d.getUTCDay() + 7) % 7 || 7;
  return new Date(Date.UTC(year, 3, 12 + shift, 21));
}

/** Год ближайшей встречи: если апрельская уже прошла — следующий. */
export function nextMeetingYear(now = new Date()) {
  const year = now.getUTCFullYear();
  return now > meetingDate(year) ? year + 1 : year;
}
