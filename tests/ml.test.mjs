import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { DOCUMENTS } from "../build/lib/buddy/knowledge.js";
import { lexical } from "../build/lib/buddy/tfidf.js";
import { fuse, search } from "../build/lib/buddy/ranking.js";
import { answer, parseRequest } from "../build/server/answer.js";
import { retrieveHybrid } from "../build/server/rag.js";
import { semantic, engineStatus, warmup } from "../build/server/e5.js";
import { BUDDY_GROUPS } from "../build/lib/selectedGroup.js";
import { GROUPS } from "../build/lib/schedule.js";
import { DEMO } from "../build/lib/buddy/mentor.js";
const input = (question) => ({ question, group: "ИУ3-12Б", date: "2026-09-17", history: [], demo: true });
const ask = (q) => retrieveHybrid(input(q), DEMO);
test("Меню первокурсников не ограничивает общий сайт кафедры", () => {
  assert.deepEqual(BUDDY_GROUPS, ["ИУ3-11Б", "ИУ3-12Б", "ИУ3-13Б", "ИУ3С-11Б", "ИУ3С-12Б"]);
  assert.ok(GROUPS.includes("ИУ3-71Б"));
  assert.equal(parseRequest({ ...input("Расписание"), group: "ИУ3-71Б" }), null);
  for (const group of BUDDY_GROUPS) assert.ok(parseRequest({ ...input("Расписание"), group }));
});
test("Уникальность карточек и проверка источников", () => {
  const keys = new Set(DOCUMENTS.map((d) => d.id));
  assert.equal(keys.size, DOCUMENTS.length);
  assert.ok(keys.size > 250);
  for (const d of DOCUMENTS) {
    assert.ok(d.label && d.keys && d.text, d.id);
    if (d.href.startsWith("/"))
      assert.ok(
        existsSync("out" + d.href + (d.href.endsWith("/") ? "index.html" : "")) ||
          existsSync("public" + d.href),
        d.href,
      );
    else if (d.href) assert.equal(new URL(d.href).protocol, "https:");
  }
});
test("Настоящие локальные векторы из ONNX и согласование с индексом", async () => {
  assert.ok(await warmup());
  assert.equal(engineStatus(), "TF-IDF + E5");
  const scores = await semantic("Подскажите, где можно почитать в тишине между занятиями?");
  assert.equal(scores.length, DOCUMENTS.length);
  assert.ok(scores.every((x) => Number.isFinite(x) && Math.abs(x) <= 1.00001));
  assert.ok(Math.max(...scores) - Math.min(...scores) > 0.01);
  const data = readFileSync("ml/passages.f32");
  assert.equal(data.length, DOCUMENTS.length * 384 * 4);
  const mat = new Float32Array(data.buffer, data.byteOffset, data.length / 4);
  for (let i = 0; i < DOCUMENTS.length; i++)
    assert.ok(Math.abs(Math.hypot(...mat.slice(i * 384, i * 384 + 384)) - 1) < 0.0001);
});
test("RRF совмещает два списка позиций", () => {
  const a = DOCUMENTS.map(() => 0),
    b = a.slice();
  a[2] = 1;
  a[1] = 0.1;
  b[1] = 0.01;
  b[0] = 0.5;
  assert.equal(fuse(a, b)[0].doc, DOCUMENTS[1]);
  assert.ok(lexical("Как получить справку?").every((x) => x >= 0 && x <= 1.00001));
  assert.equal(search("что такое РК?")[0].id, "Рубежный контроль");
});
test("Доступ, пропуск занятия, документы, сеть и физкультура разделены", async () => {
  for (const [q, re] of [
    ["Куда посмотреть, если изменилось место занятия?", /перенос|объявление преподавателя/i],
    ["Какие разделы включить в отчёт о лабораторной работе?", /ход работы/],
    ["Как восстановить пропуск?", /бюро пропусков/i],
    ["Как отработать пропущенную лабораторную?", /эксперимент/],
    ["Где получить студенческий билет?", /выдач/],
    ["Как получить справку об обучении?", /справки об обучении/],
    ["Где взять методичку по информатике?", /поиске НТБ/],
    ["Как подключиться к Wi-Fi в Бауманке?", /bmstu_student/],
    ["Как записаться на физкультуру?", /раздел «Физкультура»/],
    ["Где можно пообедать в УЛК?", /столов/],
    ["Что такое ГУК?", /главный учебный корпус/i],
    ["Где находится общежитие?", /несколько общежитий/],
    ["Как найти аудиторию 401к?", /однозначной/],
    ["Как найти друзей в группе?", /одногруппник|лекции|вместе/],
  ]) {
    const r = await ask(q);
    assert.match(r.evidence.text, re, q);
    assert.ok(r.evidence.context.length <= 3);
    assert.ok(r.evidence.sources.length);
  }
});
test("При отсутствии доказательств запрос в LLM не уходит", async () => {
  const prev = process.env.GIGACHAT_AUTH_KEY;
  process.env.GIGACHAT_AUTH_KEY = "stub";
  try {
    let calls = 0;
    for (const q of JSON.parse(readFileSync("tests/unrelated.json"))) {
      const r = await answer(input(q), fetch, async () => {
        calls++;
        throw Error("unexpected");
      });
      assert.equal(r.mode, "local", q);
      assert.match(r.answer, /не нашёл/, q);
    }
    assert.equal(calls, 0);
  } finally {
    if (prev) process.env.GIGACHAT_AUTH_KEY = prev;
    else delete process.env.GIGACHAT_AUTH_KEY;
  }
});
test("При отсутствии E5 база отвечает с помощью TF-IDF без запроса в сеть", () => {
  const r = spawnSync(
    process.execPath,
    [
      "-e",
      `require('./build/server/answer.js').answer(${JSON.stringify(input("Как получить справку об обучении?"))}).then(a=>console.log(JSON.stringify(a)))`,
    ],
    {
      env: { ...process.env, IU3_TFIDF_ONLY: "1", GIGACHAT_AUTH_KEY: "", YANDEX_API_KEY: "" },
      encoding: "utf8",
    },
  );
  assert.equal(r.status, 0, r.stderr);
  const data = JSON.parse(r.stdout);
  assert.equal(data.retrieval, "TF-IDF");
  assert.match(data.answer, /справки об обучении/);
});
test("Гибридный поиск отдаёт контекст GigaChat, источники сохраняются при сбое", async () => {
  const prev = process.env.GIGACHAT_AUTH_KEY;
  process.env.GIGACHAT_AUTH_KEY = "stub-giga";
  try {
    const item = input("Как подключиться к Wi-Fi в Бауманке?");
    let prompt = "";
    const reply = await answer(item, fetch, async (key, model, messages) => {
      prompt = messages[0].content;
      return Response.json({ choices: [{ message: { content: "Ответ по памятке" } }] });
    });
    assert.match(prompt, /bmstu_student/);
    assert.doesNotMatch(prompt, /видеопотоке/);
    assert.equal(reply.mode, "ai");
    assert.equal(reply.retrieval, "TF-IDF + E5");
    assert.ok(reply.sources[0].href.includes("bmstu.ru"));
    const fallback = await answer(item, fetch, async () => {
      throw Error("offline");
    });
    assert.equal(fallback.mode, "fallback");
    assert.match(fallback.answer, /bmstu_student/);
  } finally {
    if (prev) process.env.GIGACHAT_AUTH_KEY = prev;
    else delete process.env.GIGACHAT_AUTH_KEY;
  }
});
