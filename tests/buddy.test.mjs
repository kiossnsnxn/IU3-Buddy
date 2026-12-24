import { createGigaClient, readRoot } from "../build/server/gigachat.js";
delete process.env.GIGACHAT_AUTH_KEY;
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseRequest, answer } from "../build/server/answer.js";
import { retrieve } from "../build/lib/buddy/retrieve.js";
import { DEFAULT_GROUP, resolveGroup } from "../build/lib/selectedGroup.js";
import { GROUPS, weekKindOf } from "../build/lib/schedule.js";
import { moscow, schedule, dayDate, STEPS, inTerm, findNext } from "../build/lib/buddy/day.js";
import { GUIDE } from "../build/lib/buddy/knowledge.js";

const group = "ИУ3-11Б";
const date = "2026-09-14";
const clock = { today: date, time: "10:00" };
const ask = (question, g = group, history = []) => retrieve({ question, group: g, date, history }, clock);

test("Даты считают по Москве, без сдвига недели в часовом поясе браузера", () => {
  assert.deepEqual(moscow(new Date("2026-09-13T21:01Z")), { today: date, time: "00:01" });
  assert.equal(inTerm("2026-09-31"), false);
  assert.equal(inTerm("2027-01-11"), false);
  assert.equal(weekKindOf(dayDate(date)), "numerator");
  assert.equal(weekKindOf(dayDate("2026-09-21")), "denominator");
  assert.match(ask("Какая сейчас неделя?").text, /числитель/);
  assert.equal(schedule(group, "2026-09-20").length, 0);
  assert.ok(schedule(group, date).some((l) => l.room === "221х"));
  assert.ok(!schedule(group, "2026-09-21").some((l) => l.room === "221х"));
  assert.deepEqual(schedule(group, "2027-01-11"), []);
  assert.match(ask("Пары 11.01.2027").text, /нет выгрузки/);
});
test("Следующая пара, дата после выходного и перерывы", () => {
  assert.match(ask("Следующая пара").text, /10:10–11:40/);
  assert.match(ask("Какая следующая пара?").text, /10 мин/);
  assert.equal(findNext(group, "2026-09-19", "23:20").date, "2026-09-21");
  assert.match(ask("Есть окна в пятницу?").text, /45 мин/);
  assert.match(ask("Какая первая пара завтра?").text, /Химия/);
  assert.match(ask("Сколько пар в пятницу?").text, /занятий — 4/);
  assert.match(ask("Какие предметы у моей группы?").text, /Математический анализ/);
  assert.match(ask("Что у нас на этой неделе?").text, /19 сентября/);
});
test("Разные группы получают разные лабораторные и аудитории", () => {
  const q = "Когда следующий практикум на ЭВМ?";
  assert.match(ask(q).text, /18 сентября.*\n14:05.*318х, 311х/);
  assert.match(ask(q).text, /старосты/);
  assert.match(ask(q, "ИУ3-12Б").text, /16 сентября.*\n17:35.*524к/);
  assert.match(ask(q, "ИУ3-13Б").text, /601к/);
  assert.match(ask("А в какой аудитории?", group, [{ question: q, answer: "..." }]).text, /318х/);
  assert.match(ask("Когда следующая лабораторная по информатике?").text, /513к/);
  assert.match(ask("Кто ведет информатику?").text, /Лекция · Локтев/);
  assert.match(ask("Кто ведет информатику?").text, /Семинар · Попов/);
});
test("Все группы работают, лабораторные со стенда учитывают ограничения", () => {
  for (const g of GROUPS) assert.ok(findNext(g, date, "00:00"), g);
  assert.ok(schedule("ИУ3-71Б", "2026-10-03").some((l) => l.isLab && l.room === "Аврора"));
  assert.ok(!schedule("ИУ3-71Б", "2026-09-19").some((l) => l.isLab && l.room === "Аврора"));
});
test("Каждый шаг находит подходящую памятку или страницу", () => {
  const expected = [/ЛКС/, /10:10/, /южном крыле/, /знаменатель/, /PDF/, /отчёта/];
  STEPS.forEach((s, i) => assert.match(ask(s.ask).text, expected[i]));
  for (const doc of GUIDE) {
    if (doc.href.startsWith("/"))
      assert.ok(
        fs.existsSync(
          "app" + (doc.href.startsWith("/courses/") ? "/courses/[slug]/" : doc.href) + "page.tsx",
        ),
      );
  }
});
test("Лексический поиск различает контакты, адрес, предмет, неизвестный вопрос", () => {
  assert.match(ask("Как найти кафедру ИУ-3?").text, /5-м этаже/);
  assert.match(ask("Как связаться с кафедрой?").text, /iu3@/);
  assert.match(ask("Как попасть в ЛКС?").text, /lks.bmstu.ru/);
  assert.match(ask("Что такое РК?").text, /рубежный контроль/);
  assert.match(ask("Что такое БРС?").text, /балльно-рейтинговая/);
  assert.match(ask("Как узнать подгруппу?").text, /старосты/);
  assert.match(ask("Что изучают на практикуме на ЭВМ?").text, /[СC]\+\+/);
  assert.match(ask("Размер стипендии?").text, /не нашёл/);
});
test("API отклоняет некорректные даты, группы и слишком большие сообщения", () => {
  const valid = { group, date, question: "Привет" };
  assert.deepEqual(parseRequest(valid), { ...valid, history: [] });
  for (const data of [
    { question: " " },
    { group: "нет" },
    { date: "2026-09-31" },
    { question: "x".repeat(901) },
    { history: [{ role: "system" }] },
    { history: [null] },
  ]) {
    assert.equal(parseRequest({ ...valid, ...data }), null);
  }
});
test("Нет ключа — нет запросов к провайдеру", async () => {
  delete process.env.YANDEX_API_KEY;
  let called = false;
  const r = await answer({ group, date, history: [], question: "Что такое РК?" }, async () => {
    called = true;
    throw Error();
  });
  assert.equal(called, false);
  assert.equal(r.mode, "local");
  assert.match(r.answer, /рубежный контроль/);
});
test("Контракт Yandex, групповой контекст, история и источники", async () => {
  process.env.YANDEX_API_KEY = "test-only";
  process.env.YANDEX_FOLDER_ID = "test-folder";
  process.env.YANDEX_MODEL = "yandexgpt-5.1";
  let seen;
  const q = {
    group,
    date,
    history: [{ question: "Привет", answer: "Привет!" }],
    question: "Где находится кафедра?",
  };
  const r = await answer(q, async (url, init) => {
    seen = { url, ...init };
    return Response.json({ choices: [{ message: { content: "В южном крыле." } }] });
  });
  assert.equal(r.mode, "ai");
  assert.equal(seen.url, "https://ai.api.cloud.yandex.net/v1/chat/completions");
  assert.equal(seen.headers.Authorization, "Api-Key test-only");
  assert.equal(seen.headers["OpenAI-Project"], "test-folder");
  const body = JSON.parse(seen.body);
  assert.deepEqual(
    body.messages.map((m) => m.role),
    ["system", "user", "assistant", "user"],
  );
  assert.equal(body.model, "gpt://test-folder/yandexgpt-5.1");
  assert.match(body.messages[0].content, /ИУ3-11Б/);
  assert.match(body.messages[0].content, /южном крыле/);
  assert.equal(r.sources[0].href, "/contacts/");
  assert.doesNotMatch(JSON.stringify(r), /test-only/);
});
test("Сбой, тайм-аут или лимит провайдера дают честную локальную замену", async () => {
  process.env.YANDEX_API_KEY = "test-only";
  process.env.YANDEX_FOLDER_ID = "test-folder";
  for (const mock of [
    async () => new Response("private", { status: 401 }),
    async () => new Response(null, { status: 429 }),
    async () => {
      throw new Error("private");
    },
    async () => Response.json({}),
  ]) {
    const r = await answer({ group, date, history: [], question: "Что такое ЛР?" }, mock);
    assert.equal(r.mode, "fallback");
    assert.match(r.answer, /лабораторная/);
    assert.doesNotMatch(JSON.stringify(r), /private|test-only/);
  }
});
test("GigaChat авторизуется один раз, использует нужный источник и не раскрывает ключ", async () => {
  assert.match(readRoot(), /BEGIN CERTIFICATE/);
  process.env.GIGACHAT_AUTH_KEY = "Basic synthetic-giga";
  let yandexCalls = 0;
  const trace = [];
  const client = createGigaClient(async (url, init) => {
    trace.push([url, init]);
    if (url.includes("oauth"))
      return Response.json({ access_token: "TEMPORARY", expires_at: Date.now() + 1800000 });
    return Response.json({ choices: [{ message: { content: "Модель ответила." } }] });
  });
  for (let i = 0; i < 2; i++) {
    const res = await answer(
      { group, date, history: [], question: "Где находится кафедра?" },
      async () => {
        yandexCalls++;
        throw Error("wrong service");
      },
      client,
    );
    assert.equal(res.mode, "ai");
    assert.equal(res.model, "GigaChat-2-Pro");
    assert.equal(res.sources[0].href, "/contacts/");
    assert.doesNotMatch(JSON.stringify(res), /TEMPORARY|synthetic-giga/);
  }
  assert.equal(yandexCalls, 0);
  assert.equal(trace.length, 3);
  assert.equal(trace[0][0], "https://ngw.devices.sberbank.ru:9443/api/v2/oauth");
  assert.match(trace[0][1].headers.RqUID, /^[a-f0-9-]{36}$/);
  assert.equal(trace[0][1].headers.Authorization, "Basic synthetic-giga");
  assert.equal(trace[0][1].body, "scope=GIGACHAT_API_PERS");
  assert.equal(trace[1][0], "https://api.giga.chat/v1/chat/completions");
  assert.equal(trace[1][1].headers.Authorization, "Bearer TEMPORARY");
  const body = JSON.parse(trace[1][1].body);
  assert.equal(body.model, "GigaChat-2-Pro");
  assert.match(body.messages[0].content, /южном крыле/);
  assert.match(body.messages[0].content, /ИУ3-11Б/);
});
test("GigaChat повторяет запрос после истечения токена и сбрасывает его при смене ключа", async () => {
  let n = 0;
  const client = createGigaClient(async (url, init) => {
    if (url.includes("oauth"))
      return Response.json({ access_token: "token" + ++n, expires_at: Date.now() + 1800000 });
    if (init.headers.Authorization === "Bearer token1") return new Response(null, { status: 401 });
    return Response.json({ ok: true });
  });
  assert.equal((await client("one", "GigaChat-2-Pro", [])).status, 200);
  assert.equal(n, 2);
  assert.equal((await client("two", "GigaChat-2-Pro", [])).status, 200);
  assert.equal(n, 3);
});
test("При ошибке GigaChat используется только локальная база, даже если заданы ключи Yandex", async () => {
  process.env.GIGACHAT_AUTH_KEY = "test-only";
  process.env.YANDEX_API_KEY = "test-only";
  process.env.YANDEX_FOLDER_ID = "test-folder";
  let yandexCalls = 0;
  const client = createGigaClient(async () => new Response("sensitive", { status: 403 }));
  const res = await answer(
    { group, date, history: [], question: "Что такое РК?" },
    async () => {
      yandexCalls++;
    },
    client,
  );
  assert.equal(res.mode, "fallback");
  assert.match(res.answer, /рубежный контроль/);
  assert.doesNotMatch(JSON.stringify(res), /sensitive|test-only/);
  assert.equal(yandexCalls, 0);
});
test("Freemium обрабатывает только один запрос одновременно", async () => {
  const client = createGigaClient(async () => new Response(null, { status: 401 }));
  const first = client("one", "GigaChat-2-Pro", []);
  assert.equal((await client("one", "GigaChat-2-Pro", [])).status, 429);
  await first;
  assert.equal((await client("one", "GigaChat-2-Pro", [])).status, 401);
});

test("Первый запуск и короткая ссылка открывают бакалавриат ИУ3-12Б", () => {
  assert.equal(DEFAULT_GROUP, "ИУ3-12Б");
  assert.equal(resolveGroup("12"), DEFAULT_GROUP);
  assert.equal(resolveGroup("иу3-12м"), "ИУ3-12М");
  assert.equal(resolveGroup("ИУ3С-12Б"), "ИУ3С-12Б");
  assert.equal(resolveGroup("99"), undefined);
  assert.match(ask("Расписание 99 группы на среду").text, /группы в выгрузке нет/);
  const r = ask("Сделай расписание для 12 группы на 16 сентября");
  assert.match(r.text, /16 сентября · ИУ3-12Б/);
  assert.match(r.text, /17:35–19:05.*ЭВМ.*524к/);
  assert.equal(r.scheduleGroup, DEFAULT_GROUP);
  assert.ok(decodeURIComponent(r.sources[0].href).includes("group=ИУ3-12Б&date=2026-09-16"));
  assert.match(ask("Пары ИУ3-12Б на 23.09").text, /Социология/);
});
test("ИУ3-12Б — полные недели по ЛКС, чередование и пометка ФКиС", () => {
  const days = (mon) =>
    Array.from({ length: 7 }, (_, i) => schedule(DEFAULT_GROUP, "2026-09-" + (i + mon)));
  const num = days(14),
    den = days(21);
  assert.deepEqual(
    num.map((d) => d.length),
    [3, 2, 4, 4, 3, 3, 0],
  );
  assert.deepEqual(
    den.map((d) => d.length),
    [2, 2, 3, 4, 3, 3, 0],
  );
  assert.equal(num[2][2].title, "История России");
  assert.equal(den[2][1].title, "Социология");
  assert.match(num[3][3].details[0], /Уточни начало/);
  const result = ask("Расписание для 12 группы на неделю");
  assert.match(result.text, /ИУ3-12Б.*числитель/);
  assert.equal(ask("Сделай расписание для 12 группы").text, result.text);
  assert.match(ask("Расписание моей группы 16 сентября").text, /16 сентября · ИУ3-11Б/);
  assert.match(result.text, /Информатика .221х/);
  assert.match(result.text, /ФКиС 14:55/);
  assert.match(ask("Расписание 12 группы по знаменателю").text, /23 сентября.*Социология.*524к/);
  assert.match(ask("Какие пары у 12 группы в среду по числителю?").text, /История России/);
});

test("После РК вопрос об УЛК возвращает проверенный ответ, даже если есть ключ", async () => {
  const old = process.env.GIGACHAT_AUTH_KEY;
  process.env.GIGACHAT_AUTH_KEY = "mock";
  let calls = 0;
  const generate = async () => {
    calls++;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "УЛК — учебно-лабораторное занятие" } }],
      }),
    };
  };
  try {
    const history = [{ question: "Что такое РК?", answer: "РК — это рубежный контроль." }];
    for (const question of ["Объясни, что такое УЛК", "улк?", "Что такое «УЛК»?", "Где находится УЛК?"]) {
      const reply = await answer({ group: "ИУ3-12Б", date, history, question }, fetch, generate);
      assert.match(reply.answer, /УЛК — учебно-лабораторный корпус/);
      assert.match(reply.answer, /Рубцовская набережная, 2\/18/);
      assert.match(reply.sources[0].href, /^https:\/\/(library|pirt)\.bmstu\.ru\//);
      assert.equal(reply.mode, "local");
    }
    const missing = await answer({ group, date, history, question: "Что такое ФЖЩ?" }, fetch, generate);
    assert.match(missing.answer, /не нашёл/);
    assert.equal(calls, 0);
  } finally {
    if (old === undefined) delete process.env.GIGACHAT_AUTH_KEY;
    else process.env.GIGACHAT_AUTH_KEY = old;
  }
});

import { DEMO, INTRO_DONE, suggestion, stageOf } from "../build/lib/buddy/mentor.js";
import { parseTip, rankTip } from "../build/server/tips.js";
const intro = { group: "ИУ3-12Б", demo: true, done: INTRO_DONE };

test("Этап зависит от прогресса, рекомендация — от ближайшей пары и невыполненных шагов", () => {
  assert.equal(stageOf([]), 0);
  assert.equal(stageOf(["lks", "schedule"]), 1);
  assert.equal(stageOf(INTRO_DONE), 2);
  const evening = { today: "2026-09-17", time: "19:15" };
  assert.equal(suggestion(intro.group, evening, []).id, "schedule");
  assert.equal(suggestion(intro.group, evening, ["schedule"]).id, "week");
  assert.equal(suggestion(intro.group, DEMO, [...INTRO_DONE, "lab"]), undefined);
  assert.equal(
    suggestion(
      intro.group,
      DEMO,
      STEPS.map((s) => s.id),
    ),
    undefined,
  );
  assert.equal(suggestion(intro.group, { today: "2027-01-12", time: "12:00" }, []), undefined);
});
test("Демо на 16 сентября связывает подсказку, данные ЛКС и чат ИУ3-12Б", async () => {
  const tip = suggestion(intro.group, DEMO, INTRO_DONE);
  assert.equal(tip.day, "2026-09-17");
  assert.equal(tip.id, "lab");
  assert.equal(tip.subject, "Информатика · 401к");
  assert.equal(tip.time, "12:25–13:55");
  assert.match(tip.heading, /Завтра в 12:25/);
  const input = parseRequest({ ...intro, question: tip.question, date: tip.day });
  assert.equal(input.demo, true);
  const reply = await answer(input);
  assert.match(reply.answer, /401к\nчт, 17 сентября · 12:25–13:55/);
  assert.match(reply.answer, /1\..*\n2\..*\n3\./);
  assert.ok(reply.sources[0].href.endsWith("date=2026-09-17#board"));
  assert.equal(parseRequest({ ...input, demo: "false" }), null);
});
test("Модель выбирает номер совета. Личные данные, группа и аудитория в запрос не уходят", async () => {
  assert.equal(parseTip({ ...intro, group: "123" }), null);
  assert.equal(parseTip({ ...intro, demo: "да" }), null);
  assert.equal(parseTip({ ...intro, done: ["???"] }), null);
  const input = parseTip({ ...intro, history: ["История студента"], done: [...INTRO_DONE, "week"] });
  assert.deepEqual(input, intro);
  const cfg = { provider: "gigachat", model: "GigaChat-2-Pro", key: "test" };
  let prompt, priority;
  const selection = await rankTip(input, cfg, async (_key, _model, messages, low) => {
    prompt = JSON.stringify(messages);
    priority = low;
    return Response.json({ choices: [{ message: { content: "2." } }] });
  });
  assert.equal(priority, true);
  assert.match(prompt, /Учёба/);
  assert.match(prompt, /Информатика/);
  assert.doesNotMatch(prompt, /ИУ3-12Б|401к|История студента/);
  assert.deepEqual(selection, { id: "lab", day: "2026-09-17", index: 1, ai: true });
  for (const content of ["9", "Текст вместо выбора", "", null]) {
    const res = await rankTip(input, cfg, async () =>
      Response.json({ choices: [{ message: { content } }] }),
    );
    assert.equal(res.index, 0);
    assert.ok(!res.ai);
  }
  let called = 0;
  const fail = async () => {
    called++;
    throw Error("offline");
  };
  assert.equal((await rankTip(input, cfg, fail)).index, 0);
  await rankTip(input, { ...cfg, provider: "yandex" }, fail);
  await rankTip(input, { ...cfg, key: "" }, fail);
  await rankTip({ ...input, done: [...INTRO_DONE, "lab"] }, cfg, fail);
  assert.equal(called, 1);
});
test("Вопрос в чате получает приоритет над фоновой рекомендацией", async () => {
  let calls = 0;
  const client = createGigaClient(async (url, req) => {
    if (!calls++)
      return new Promise((_, reject) =>
        req.signal.addEventListener("abort", () => reject(new Error("cancelled"))),
      );
    if (url.includes("oauth")) return Response.json({ access_token: "mock", expires_at: Date.now() + 5e5 });
    return Response.json({ limit: JSON.parse(req.body).max_tokens });
  });
  const first = client("test", "model", [], true);
  const aborted = assert.rejects(first, /cancelled/);
  const reply = await client("test", "model", []);
  await aborted;
  assert.equal((await reply.json()).limit, 550);
});
