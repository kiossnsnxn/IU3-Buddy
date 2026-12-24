import { search } from "./ranking";
import { TYPE_LABEL, WEEK_LABEL, weekKindOf, weekNumberOf, type Lesson } from "../schedule";
import {
  caption,
  dayDate,
  findNext,
  inTerm,
  moscow,
  nextDay,
  pad,
  schedule,
  scheduleURL,
  toMin,
  type Reference,
} from "./day";
import { DEMO, suggestion } from "./mentor";
import { resolveGroup } from "../selectedGroup";
import { GUIDE, ULK, reference, words, type Passage } from "./knowledge";

export type RequestData = {
  demo?: boolean;
  group: string;
  date: string;
  question: string;
  history: { question: string; answer: string }[];
};
export type Evidence = {
  text: string;
  sources: Reference[];
  context: string[];
  scheduleGroup?: string;
  direct?: boolean;
};
type Clock = ReturnType<typeof moscow>;
const clean = (s: string) => s.toLowerCase().replaceAll("ё", "е").replaceAll(" ", " ");
const DAYS = ["воскресен", "понедель", "вторник", "среду", "четвер", "пятниц", "суббот"];
const MONTHS = [
  "январ",
  "феврал",
  "март",
  "апрел",
  "мая",
  "июн",
  "июл",
  "август",
  "сентябр",
  "октябр",
  "ноябр",
  "декабр",
];
function dateOf(q: string, selected: string, today: string) {
  const explicit = q.match(/(?:^|\s)(\d{1,2})[./](\d{1,2})(?:[./](\d{4}))?(?!\d)/);
  if (explicit)
    return (explicit[3] || today.slice(0, 4)) + "-" + pad(+explicit[2]) + "-" + pad(+explicit[1]);
  const named = q.match(/(?:^|\s)(\d{1,2})\s+([а-я]+)/g);
  for (const token of named ?? []) {
    const [n, label] = token.trim().split(/\s+/);
    const month = MONTHS.findIndex((m) => label.startsWith(m));
    if (month !== -1) return selected.slice(0, 4) + "-" + pad(month + 1) + "-" + pad(+n);
  }
  if (q.includes("послезавтра")) return nextDay(today, 2);
  if (q.includes("завтра")) return nextDay(today);
  if (q.includes("вчера")) return nextDay(today, -1);
  if (/сегодня|сейчас/.test(q)) return today;
  const weekday = DAYS.findIndex((w) => q.includes(w));
  if (weekday !== -1) {
    const offset = weekday - dayDate(selected).getDay();
    return nextDay(selected, offset < 0 ? offset + 7 : offset);
  }
  return selected;
}
const weekText = (date: string) =>
  weekNumberOf(dayDate(date)) + "-я неделя, " + WEEK_LABEL[weekKindOf(dayDate(date))];
const lessonText = (l: Lesson) =>
  [
    l.from + "–" + l.to,
    l.title + " (" + TYPE_LABEL[l.type].toLowerCase() + ")",
    l.room,
    l.teacher,
    ...(l.details ?? []),
  ]
    .filter(Boolean)
    .join(" · ");
const prep =
  /подготов|взять|принести|пропуст|отработ|забол|что такое|значит|установ|как сда|(?:^| )формат|нужно для|чем отлич/;
function lookupSchedule(q: string, group: string, selected: string, clock: Clock): Evidence | undefined {
  const weekly = /на (?:эту |всю |текущую |следующую )?неделю|на (?:этой|следующей) неделе/.test(q);
  const requested = dateOf(q, selected, clock.today);
  let date = /следующ[а-я]* недел/.test(q) ? nextDay(requested, 7) : requested;
  const aboutWeek = /числител|знаменател|какая.{0,16}недел|недел.{0,8}какая|четная.{0,6}недел/.test(q);
  const timed =
    /завтра|сегодня|вчера|сейчас|(?:^| )пар(?:ы|а|у|ах|е|ой)?(?:$|[ .?!])|расписани|занят|окно|перерыв|окна|окон|следующ|ближайш|сколько до|когда|во сколько|ведет|преподает|во скольк|аудитори|которой|этот день|этот же день/.test(
      q,
    ) ||
    weekly ||
    DAYS.some((d) => q.includes(d)) ||
    date !== selected;
  if (
    !aboutWeek &&
    (!timed ||
      prep.test(q) ||
      /время работы|попасть в|преподавател[яь] кафедры|подгрупп|кафедр|семестр|режим работы|личный кабинет|сессия|каникул|пересда|экзамен|дедлайн|зачет|рубежн|контрольн|(?:^| )рк|учебный план/.test(
        q,
      ))
  )
    return;
  if (!inTerm(date))
    return {
      text:
        (aboutWeek ? "Числитель и знаменатель чередуются через неделю. " : "") +
        "На эту дату у меня нет выгрузки. Доступно расписание за сентябрь–декабрь 2026 года. Для других дат проверь ЛКС.",
      sources: [{ label: "ЛКС", href: "https://lks.bmstu.ru/" }],
      context: [],
    };
  const weekPlan = /расписани|пары|занятия|какие пар/.test(q) && /числител|знаменател/.test(q);
  if (
    weekPlan &&
    !/сегодня|завтра|вчера|\d{1,2}[./]\d{1,2}/.test(q) &&
    !MONTHS.some((m) => q.includes(m))
  ) {
    const wanted = q.includes("знаменател") ? "denominator" : "numerator";
    if (weekKindOf(dayDate(date)) !== wanted)
      date = inTerm(nextDay(date, 7)) ? nextDay(date, 7) : nextDay(date, -7);
  }
  let target = date;
  let rows = schedule(group, date);
  let text = "";
  const now = date === clock.today ? clock.time : "00:00";
  if (
    /сколько (?:у меня |у нас )?(?:пар|занятий)/.test(q) &&
    !weekly &&
    !/лаборатор|лекци|семинар/.test(q)
  ) {
    text = caption(date) + " · " + group + " · занятий — " + rows.length + ".";
    if (rows.length) text += "\nНачало в " + rows[0].from + ", конец в " + rows[rows.length - 1].to + ".";
  } else if ((weekly && !aboutWeek) || (weekPlan && !DAYS.some((w) => q.includes(w)))) {
    const monday = nextDay(date, -((dayDate(date).getDay() + 6) % 7));
    const days = Array.from({ length: 7 }, (_, i) => nextDay(monday, i)).filter(inTerm);
    text =
      group +
      " · " +
      weekText(date) +
      "\n" +
      days
        .map((d) => {
          const list = schedule(group, d);
          return (
            caption(d) +
            " — " +
            (list.length
              ? list.map((l) => l.from + " " + l.title + (l.room ? " (" + l.room + ")" : "")).join(", ")
              : "нет пар")
          );
        })
        .join("\n");
    if (text.includes("ФКиС "))
      text += "\nВремя ФКиС уточни у преподавателя. В сетке и названии указаны разные часы.";
  } else if (aboutWeek && !/расписани|пары|занятия|какие пар/.test(q)) {
    const then = nextDay(date, 7);
    text =
      caption(date) +
      " — " +
      weekText(date) +
      ". Числитель и знаменатель чередуются через неделю. Пары без такой пометки идут каждую неделю." +
      (inTerm(then) ? "\n" + caption(then) + " — " + weekText(then) + "." : "");
  } else if (/окно|окна|окон|перерыв/.test(q)) {
    const gaps = rows
      .slice(1)
      .map((row, i) => ({ from: rows[i].to, to: row.from, min: toMin(row.from) - toMin(rows[i].to) }))
      .filter((g) => g.min > 0);
    text =
      caption(date) +
      " · " +
      group +
      "\n" +
      (gaps.length
        ? "Перерывы между занятиями\n" +
          gaps.map((g) => g.from + "–" + g.to + " · " + g.min + " мин").join("\n")
        : "Между парами перерывов нет.");
  } else {
    const lab = /(?:^|\s)(?:лаб[ауыое]?|лр|лаборатор[а-я]*)(?:$|[\s?!.,])/.test(q);
    const lecture = /лекци/.test(q);
    const seminar = /семинар/.test(q);
    const subjects = [
      ...new Set(
        Array.from({ length: 29 }, (_, i) => schedule(group, nextDay(date, i - 14)))
          .flat()
          .map((l) => l.title),
      ),
    ];
    const normalized = q
      .replace(/матан[а-я]*/g, "математический анализ")
      .replace(/инф[ауеы](?=\s|$|[?,.!])/g, "информатика")
      .replace(/английск[а-я]*/g, "иностранный язык");
    const tokens = words(normalized);
    const candidates = subjects
      .map((title) => ({
        title,
        score: words(title).filter(
          (w) => w.length >= 4 && tokens.some((k) => k.slice(0, 5) === w.slice(0, 5)),
        ).length,
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    const subject = candidates[0]?.title;
    const anySubject = subject || lab || lecture || seminar;
    if (
      !subject &&
      /(лаборатор[а-я]*|лаб[а-я]*|заняти[а-я]*|пар[аы]) по [а-я]{3,}|(?:когда|ведет|преподает).{0,20}(?:физик[ауе]|математик[аеу]|хими[юяи]|биологи[юяи]|экономик[уае]|программировани[ею])/.test(
        q,
      )
    ) {
      text = "Не нашёл такой предмет в расписании " + group + ". Уточни название по расписанию группы.";
      return { text, context: [text], sources: [{ label: "Расписание", href: scheduleURL(group, date) }] };
    }
    const matches = (l: Lesson) =>
      (!lab || l.type === "lab") &&
      (!lecture || l.type === "lecture") &&
      (!seminar || l.type === "seminar") &&
      (!subject || subject === l.title);
    const concrete =
      /сегодня|завтра|вчера|в этот день|на этот день|\d{1,2}[./]\d{1,2}/.test(q) ||
      DAYS.some((w) => q.includes(w)) ||
      MONTHS.some((w) => q.includes(w));
    const wantsNext =
      /следующ|ближайш|сколько до/.test(q) ||
      (!concrete && anySubject && /когда|ведет|преподает|во сколько|где/.test(q));
    rows = rows.filter(matches);
    if (subject && !concrete && /ведет|преподает/.test(q) && !/следующ|ближайш/.test(q)) {
      const all = Array.from({ length: 27 }, (_, i) => schedule(group, nextDay(date, i - 13)))
        .flat()
        .filter(matches);
      const list = [
        ...new Set(all.map((l) => TYPE_LABEL[l.type] + " · " + (l.teacher || "преподаватель не указан"))),
      ];
      text = subject + " · " + group + "\n" + list.join("\n");
      target = findNext(group, date, now, matches)?.date ?? date;
      return {
        text,
        context: [text],
        sources: [{ label: "Расписание · осень 2026", href: scheduleURL(group, target) }],
      };
    }
    if (wantsNext && !concrete) {
      const found = findNext(group, date, now, matches);
      if (found) {
        target = found.date;
        rows = [found.lesson];
      } else rows = [];
    } else if (/сейчас|идет пара/.test(q) && !aboutWeek) {
      rows = rows.filter((l) => l.from <= now && now < l.to);
    } else if (/перв[а-я]+ (пар|занят)/.test(q)) rows = rows.slice(0, 1);
    else if (/последн[а-я]+ (пар|занят)/.test(q)) rows = rows.slice(-1);
    else if (wantsNext) rows = rows.filter((l) => l.from > now).slice(0, 1);
    const start = caption(target) + " · " + group + " · " + weekText(target);
    const delta =
      rows.length && date === clock.today && target === date ? toMin(rows[0].from) - toMin(now) : 0;
    text =
      start +
      "\n" +
      (rows.length
        ? rows.map(lessonText).join("\n")
        : wantsNext && !concrete
          ? "В ближайшие три недели в пределах выгрузки совпадений нет."
          : "На этот день подходящих занятий в расписании нет.");
    if (wantsNext && delta > 0) text += "\nДо начала " + delta + " мин.";
    if (rows.some((l) => l.room.includes(","))) text += "\nРаспределение по аудиториям уточни у старосты.";
    if (rows.some((l) => l.isLab)) text += "\nДату начала лабораторных уточни у преподавателя.";
  }

  return {
    text,
    context: [text],
    sources: [{ label: "Расписание · осень 2026", href: scheduleURL(group, target) }],
  };
}

const unknown: Evidence = {
  text: "В материалах ИУ-3 я не нашёл точного ответа. Попробуй уточнить вопрос или обратись на кафедру.",
  sources: [{ label: "Контакты ИУ-3", href: "/contacts/" }],
  context: [],
};
export function prepare(
  input: RequestData,
  clock = input.demo ? DEMO : moscow(),
): Evidence | { query: string } {
  if (input.question.startsWith("Как подготовиться к лабораторной")) {
    const item = suggestion(input.group, clock, []);
    if (item?.id === "lab" && item.question === input.question) {
      const fact = "Лабораторная · " + item.subject + "\n" + caption(item.day) + " · " + item.time;
      const tips = item.advice.map((line, i) => String(i + 1) + ". " + line).join("\n");
      return {
        text: fact + "\n\n" + tips + "\n\nЭто советы. Точные требования уточни у преподавателя.",
        sources: [item.schedule, { label: "Памятка Buddy · Первая лабораторная", href: "" }],
        context: [fact, "Дай три коротких совета. Не добавляй требований.\n" + tips],
      };
    }
  }
  const { group, date, history } = input;
  const q = clean(input.question)
    .trim()
    .replace(/(?:^| )среда(?=$|[ ?.])/, " среду");
  if (
    /велопарков|припарков|парковк|велосипед|размер стипенди|сумма стипенди|сколько.{0,14}стипенди|стипенди.{0,12}(?:размер|рублей)|когда.{0,18}стипенди|стоимость|дат[ауы] (экзамен|сесси)|номер старост|номер телефон[а]? старост|когда (?:сессия|экзамен|каникулы|рк|пересдача)|балл[а-я]* (?:у меня|я получил)|какие у меня оценки/.test(
      q,
    )
  )
    return unknown;
  // Проверенная расшифровка важнее совпадений со словом «лабораторный».
  const mentionsULK = /(?:^|[^а-яa-z0-9])улк(?:$|[^а-яa-z0-9])|учебно[- ]лабораторн[а-я]* корпус/.test(q);
  if (
    mentionsULK &&
    !/гук|столов|поес|кафетер|перекус|обед|библиот|читаль|зал|номер|аудитор|корпусами|между|какие пары|расписани|следующая пара|сколько пар/.test(
      q,
    )
  ) {
    const location = /где|найти|пройти|добраться|попасть|проехать|дойти|адрес/.test(q);
    const routes = location ? " Схема прохода есть на странице МГТУ по ссылке ниже." : "";
    const source = location
      ? { label: "МГТУ · Схема прохода к УЛК", href: "https://pirt.bmstu.ru/ru_ru/travel-to-mstu/" }
      : reference(ULK);
    return { text: ULK.text + routes, sources: [source], context: [ULK.text], direct: true };
  }
  // Не подменяем неизвестное сокращение похожей расшифровкой из другой справки.
  const term = q.match(
    /(?:что (?:такое|значит|означает)|расшифруй|как расшифровывается)\s+[«"“]?([а-яa-z]{2,8})[»"”?!.,\s]*$/,
  )?.[1];
  if (term && !["рк", "лр", "лкс", "брс", "lks"].includes(term) && !search(term).length) return unknown;
  const last = history.at(-1);
  const follow =
    !!last &&
    /^(а (там|она|он |где|когда|во сколько|кто|в какой|почему)|кто ведет|где она|а в какой|объясни проще|подробнее|а какая аудитория)/.test(
      q,
    );
  const query = follow ? q + " " + clean(last.question) : q;
  // Указание группы в вопросе влияет только на ответ, выбор в интерфейсе сохраняется.
  const full = query.match(/иу3[си]?[-–—]\d{2}[бма]/i);
  const short = query.match(
    /(?:^|\s)(\d{2})(?:-?(?:й|ой|я|ая))?\s+групп|групп[а-я]*\s*№?\s*(\d{2})(?!\d|[./]\d|\s+(?:январ|феврал|март|апрел|мая|июн|июл|август|сентябр|октябр|ноябр|декабр))/,
  );
  const mentioned = full?.[0] ?? short?.[1] ?? short?.[2];
  const requestedGroup = resolveGroup(mentioned);
  if (mentioned && !requestedGroup && /расписани|пар[ауы]|занят/.test(query)) {
    const text = "Такой группы в выгрузке нет. Проверь шифр в списке групп.";
    return { text, context: [text], sources: [{ label: "Расписание", href: "/schedule/" }] };
  }
  const wholeGroup =
    requestedGroup &&
    /расписани/.test(query) &&
    !/завтра|вчера|сегодня|сейчас|день|недел|числител|знаменател|\d[./]\d/.test(query) &&
    !DAYS.some((w) => query.includes(w)) &&
    !MONTHS.some((m) => query.includes(m));
  // «Где аудитория 401к?» не означает «покажи все пары на день».
  const referenceQuestion = [
    // Навигация и доступ в корпус
    /букв|заперт|обозначен|расшифр|никого нет|пропуск|аудитори[а-я]* (?:закрыт|пуст)|(?:в каком здании|где находится).{0,20}аудитор|где (?:находится )?(?:кабинет|аудитори)|как (?:найти|дойти|пройти|попасть)/,
    // Задачи первокурсника и материалы
    /как (?:дав|сда|оформ|писа|обща|разобр|использовать|читать|понять|получить)|подготов|отработ|что брать|что взять|взять с собой|первую пару|физкультур|по физре|на физру|измайлов|записаться|методичк|какие разделы|(?:окно|перерыв).{0,23}это что|что такое окно/,
    // Изменения и инструкции к расписанию
    /(?:время|расписание).{0,22}(?:отлича|не совпад)|изменени|изменил|сменил|смена|поменял|перенес|перенос|отменил|отменен|скачать|печат|что значит|две пары подряд|почему|график лаб/,
    // Документы, службы и кафедра
    /как связаться|где получить|кто заведует|когда консультац|справк|студенческ.{1,7}билет|восстанов|кому написать|обед|встреч|столовая|где поесть|список преподавател|(?:кафедр|кабинет|документ|лекци|печатн|спорт|домашн).*(?:выбор|сроки|изуча|учат|преподавател|книг)/,
  ].some((pattern) => pattern.test(query));
  const scheduleData =
    referenceQuestion && !/числител|знаменател/.test(query)
      ? undefined
      : lookupSchedule(wholeGroup ? query + " на неделю" : query, requestedGroup ?? group, date, clock);
  if (scheduleData) return { ...scheduleData, scheduleGroup: requestedGroup ?? group };
  if (/^(привет|здравствуй|ку|что ты умеешь|помоги|добрый день|с чего начать|как начать)[!?. ]*$/.test(q)) {
    return {
      text: "Привет! Твоя группа — " + group + ". " + GUIDE[0].text,
      sources: [],
      context: [GUIDE[0].text],
    };
  }
  if (/(моя групп|в какой я групп|какая у меня групп)/.test(q)) {
    return { text: "Выбрана группа " + group + ".", sources: [], context: ["Выбрана группа " + group] };
  }
  if (
    /какие (?:у меня |у нас )?(?:предметы|дисциплины)|мои (?:предметы|дисциплины)/.test(q) &&
    !/план|конкретн/.test(q)
  ) {
    const titles = [
      ...new Set(
        Array.from({ length: 15 }, (_, i) => schedule(group, nextDay(date, i - 7)))
          .flat()
          .map((l) => l.title),
      ),
    ];
    if (titles.length) {
      const text =
        "В расписании " +
        group +
        " за две недели вокруг " +
        caption(date) +
        " есть такие предметы — " +
        titles.join(", ") +
        ". Для полного списка сверь учебный план.";
      return {
        text,
        context: [text],
        sources: [
          { label: "Расписание", href: scheduleURL(group, date) },
          { label: "Учебные планы", href: "/plans/" },
        ],
      };
    }
  }
  return { query };
}
export function fromDocs(docs: Passage[]): Evidence {
  if (!docs.length) return unknown;
  return {
    text: docs[0].text,
    sources: docs.map(reference),
    context: docs.map((d) => d.label + " — " + d.text),
  };
}

export function retrieve(input: RequestData, clock = input.demo ? DEMO : moscow()): Evidence {
  const plan = prepare(input, clock);
  return "query" in plan ? fromDocs(search(plan.query)) : plan;
}
