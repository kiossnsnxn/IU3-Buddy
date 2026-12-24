import { DOCUMENTS, type Passage } from "./knowledge";
import { lexical } from "./tfidf";
export type Candidate = { doc: Passage; lex: number; dense: number; rrf: number };
export const sorted = (values: number[]) =>
  values.map((score, i) => ({ score, i })).sort((a, b) => b.score - a.score);
// RRF объединяет места документов в двух списках, без сложения несопоставимых оценок.
export function fuse(sparse: number[], dense?: number[]): Candidate[] {
  const all = DOCUMENTS.map((doc, i) => ({ doc, lex: sparse[i], dense: dense?.[i] ?? 0, rrf: 0 }));
  for (const channel of dense ? [sparse, dense] : [sparse]) {
    sorted(channel)
      .slice(0, 10)
      .forEach(({ score, i }, pos) => {
        if (score > 0) all[i].rrf += 1 / (10 + pos + 1);
      });
  }
  return all.filter((x) => x.rrf > 0).sort((a, b) => b.rrf - a.rrf || b.lex - a.lex);
}
// Правила для коротких терминов с несколькими значениями.
// Не меняют текст ответа — привязывают однозначное намерение к карточке базы.
function exactId(query: string) {
  const q = query
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[!?.,«»"“”]/g, " ")
    .trim()
    .replace(/\s+/g, " ");
  const acronym = q.match(
    /(?:^|что (?:такое|значит|означает) |расшифруй |как расшифровывается )([а-яa-z]{2,6}\d?)$/,
  )?.[1];
  const glossary: Record<string, string> = {
    рк: "Рубежный контроль",
    рк1: "Рубежный контроль",
    рк2: "Рубежный контроль",
    брс: "Баллы",
    лр: "Первая лабораторная",
    зе: "Учебная нагрузка",
    дз: "homework",
    идз: "homework",
    рпз: "rpz",
    еуз: "account",
    гук: "guk",
    гз: "guk",
    улк: "Библиотека МГТУ · УЛК",
    нтб: "library",
    лкс: "ЛКС МГТУ",
    lks: "ЛКС МГТУ",
    lms: "lms",
    лмс: "lms",
    иу3: "Кафедра ИУ-3",
  };
  if (acronym && Object.hasOwn(glossary, acronym)) return glossary[acronym];
  if (
    /(?:изменил|поменял|перенес|перенос|сменил|смена|отменил)/.test(q) &&
    /место|заняти|пару|пар[аы]|аудитори|семинар|лекци/.test(q)
  )
    return "schedule-change";
  if (
    /адрес|где наход/.test(q) &&
    /главн[а-я]+ (?:здани|корпус)|гук/.test(q) &&
    !/улк|кафедр|деканат|поес|библиот|столов/.test(q)
  )
    return "guk";
  if (
    /кафедр/.test(q) &&
    !/заняти|изуча|учат|язык|преподавател|лаборатор|завед|учебн|сайт|соцсет|проект|факультет|деканат|групп/.test(
      q,
    )
  ) {
    if (/связаться|почт|контакт|позвон|телефон|время работы|часы работы|e-?mail/.test(q))
      return "Контакты ИУ-3";
    if (/где|адрес|найти|находится|добрать|попасть|пройти|дойти|этаж|дорог/.test(q)) return "Схема прохода";
  }
  if (
    /(?:попасть|открыть|зайти|войти|ссылка|вход|где).{0,10}(?:лкс|lks|личн[а-я]* кабинет студента)$/.test(
      q,
    ) &&
    !/парол|забыл|не могу|ошиб/.test(q)
  )
    return "ЛКС МГТУ";
  if (/столов|перекус|поесть|обед|покуша|буфет/.test(q)) {
    if (/улк/.test(q)) return "canteen-ulk";
    if (/гук|главном корпусе|главном здании/.test(q)) return "canteen";
  }
  if (/(?:аудитор|кабинет|букв|номер)/.test(q) && /без букв/.test(q)) return "no-letter";
  if (/(?:аудитор|кабинет|букв|номер|найти|попасть|где)/.test(q)) {
    const code = q.match(/(?:\d{3}|букв[ауы] )([клхю])(?:\s|$)/)?.[1];
    if (code)
      return ({ л: "room-l", к: "room-k", х: "room-x", ю: "south" } as Record<string, string>)[code];
  }
  if (
    /(?:расписан|время пары|время занятия)/.test(q) &&
    /отлича|разн[а-я]* время|не совпад|расхож|поменялось/.test(q)
  )
    return /фкис|физр|физкульт/.test(q) ? "sport-conflict" : "schedule-change";
  if (/(?:пропустил|пропуск пары|отработ|не приш[её]л)/.test(q) && /лаборатор|лабу|лр/.test(q))
    return "retake-lab";
  if (
    /(?:пропуск|карточк)/.test(q) &&
    /потеря|терял|украли|восстанов|забыл|дубликат/.test(q) &&
    !/занят|лекц|семинар|пропуск пары/.test(q)
  )
    return "pass";
}

export function exactDocument(query: string) {
  const id = exactId(query);
  return id ? DOCUMENTS.find((d) => d.id === id) : undefined;
}

export function ranked(query: string, dense?: number[]) {
  const scores = lexical(query);
  const preferred = exactId(query);
  if (preferred) {
    const idx = DOCUMENTS.findIndex((d) => d.id === preferred);
    if (idx >= 0) return [{ doc: DOCUMENTS[idx], lex: scores[idx], dense: dense?.[idx] ?? 0, rrf: 1 }];
  }
  const rows = fuse(
    scores.map((v) => (v >= 0.09 ? v : 0)),
    dense,
  )
    // Профили преподавателей релевантны по фамилии, но слово «преподаватель»
    // само по себе не делает карточку конкретного человека ответом.
    .filter(
      ({ doc }) =>
        !doc.id.startsWith("teacher-") ||
        query.toLowerCase().includes(doc.label.split(" ")[0].toLowerCase().slice(0, -1)),
    );
  if (!rows.length) return [];
  // Порог калибруется на конкретной версии E5, это не вероятность.
  // При слабом совпадении терминов допускается уверенный семантический ответ.
  if (dense && Math.max(...scores) < 0.12) {
    const top = sorted(dense)[0];
    return top.score >= 0.858 ? rows.filter((r) => r.doc === DOCUMENTS[top.i]) : [];
  }
  // При равенстве RRF округляем шум косинуса до сотых, затем сравниваем слова.
  if (dense)
    rows.sort(
      (a, b) => b.rrf - a.rrf || Math.round(100 * b.dense) - Math.round(100 * a.dense) || b.lex - a.lex,
    );
  const first = rows[0];
  if (first.lex < 0.12 && (!dense || first.dense < 0.856)) return [];
  if (dense && first.dense < 0.814 && first.lex < 0.31) return [];
  if (!dense && first.lex < 0.155) return [];
  return rows
    .filter(
      (item, i) =>
        i === 0 ||
        (item.rrf >= first.rrf * 0.76 &&
          item.lex >= Math.max(0.13, first.lex * 0.65) &&
          (!dense || item.dense >= first.dense - 0.021)),
    )
    .slice(0, 3);
}
export function search(query: string, dense?: number[]) {
  return ranked(query, dense).map((x) => x.doc);
}
