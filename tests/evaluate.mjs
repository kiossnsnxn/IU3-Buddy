// Контроль поиска без генерации. Положительная метка — id хотя бы одной подходящей карточки.
import fs from "node:fs";
import assert from "node:assert/strict";
import { DOCUMENTS as docs } from "../build/lib/buddy/knowledge.js";
import { lexical } from "../build/lib/buddy/tfidf.js";
import { sorted, fuse, ranked } from "../build/lib/buddy/ranking.js";
import { warmup, semantic } from "../build/server/e5.js";
import { retrieveHybrid } from "../build/server/rag.js";
const load = (name) => JSON.parse(fs.readFileSync(new URL("./" + name + ".json", import.meta.url), "utf8"));
const clock = { today: "2026-09-16", time: "19:15" };
const input = (question) => ({ question, group: "ИУ3-12Б", date: clock.today, history: [] });
assert.ok(await warmup(), "Нужны веса E5 и актуальный индекс");
const metrics = {};
const verbose = process.argv.includes("--verbose");
for (const split of ["queries", "check", "holdout"]) {
  const data = load(split);
  const names = ["TF-IDF", "E5", "RRF", "RRF + правила"];
  const ranks = Object.fromEntries(names.map((n) => [n, []]));
  for (const [q, ...gold] of data) {
    assert.ok(
      gold.every((id) => docs.some((d) => d.id === id)),
      q,
    );
    const tf = lexical(q),
      e5 = await semantic(q);
    assert.ok(e5);
    const variants = [
      sorted(tf)
        .filter((x) => x.score > 0)
        .map((x) => docs[x.i]),
      sorted(e5).map((x) => docs[x.i]),
      fuse(tf, e5).map((x) => x.doc),
      ranked(q, e5).map((x) => x.doc),
    ];
    variants.forEach((c, i) => {
      const rank = c.findIndex((d) => gold.includes(d.id)) + 1;
      ranks[names[i]].push(rank);
    });
    if (verbose) console.log(q, variants.map((x, i) => names[i] + "=" + x[0]?.id).join(" | "));
    if (!gold.includes(variants[3][0]?.id))
      console.log("Промах:", q, variants[3][0]?.label || "нет ответа");
  }
  const count = data.length;
  metrics[split] = Object.fromEntries(
    names.map((n) => [
      n,
      {
        count,
        top1: ranks[n].filter((r) => r === 1).length,
        top3: ranks[n].filter((r) => r > 0 && r <= 3).length,
        mrr3: +(ranks[n].reduce((sum, r) => sum + (r > 0 && r <= 3 ? 1 / r : 0), 0) / count).toFixed(3),
      },
    ]),
  );
  console.log(split);
  console.table(metrics[split]);
}
const unknown = load("unrelated");
let rejected = 0;
for (const q of unknown) {
  const { evidence } = await retrieveHybrid(input(q), clock);
  if (!evidence.context.length) rejected++;
  else console.log("Лишний ответ:", q, evidence.sources[0]?.label);
}
console.log("Отказ при отсутствии данных", rejected, "/", unknown.length);
