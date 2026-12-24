import { DOCUMENTS, words } from "./knowledge";

// Нормализация одинакова у запроса и у всех полей документа.
// Цифры и короткие аббревиатуры не сворачиваем в общую основу.
function terms(value: string) {
  const s = value
    .toLowerCase()
    .replace(/wi[ -]?fi|вай[ -]?фай/g, "wifi")
    .replace(/иу[- ]3/g, "иу3")
    .replace(/друз(?:ей|ья|ьями|ьям)/g, "друзья")
    .replace(/поток[ауы]?/g, "группа");
  const raw = s.match(/[a-zа-яё0-9+]+/g) ?? [];
  const out: string[] = [];
  for (const w of raw) {
    const stem = words(w)[0];
    if (
      !stem ||
      /^(почему|каком|пожалуйста|такой|назыв|хотеть|хоч|хочу|знаю|этот|где|как|какой|спроси|каких|дай|могу|чтоб|чтобы|делать|дел|нужн|мн|ли|по|во|за|на|от|до|об|из|со|под|не|ни|при|но|там|их|без|все|мы|он|ты|вы|так|или|ну|же|то|для|смогу|сам|наша|нее|теб|был|бы|есть|скаж|хотел|тут|тебя|уже|сразу|такж|должен|очень|что|какая|привет|вот|ещ|свой|подскажи|прост)$/.test(
        stem,
      )
    )
      continue;
    out.push(stem);
    // Общая часть при русском склонении, например «кафедре» и «кафедрой».
    if (/^[а-я]{6,}$/.test(stem)) out.push("~" + stem.slice(0, 5));
  }
  return out;
}
type Sparse = Map<string, number>;
const df: Sparse = new Map();
const counts = DOCUMENTS.map((d) => {
  const freq: Sparse = new Map();
  for (const [value, weight] of [
    [d.label, 4],
    [d.keys, 3],
    [d.text, 1],
  ] as const) {
    for (const term of terms(value)) freq.set(term, (freq.get(term) ?? 0) + weight);
  }
  for (const t of freq.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  return freq;
});
function unit(tf: Sparse) {
  let squared = 0;
  for (const [t, n] of tf) {
    const idf = 1 + Math.log((DOCUMENTS.length + 1) / (1 + (df.get(t) ?? 0)));
    const v = (1 + Math.log(n)) * idf * (t[0] === "~" ? 0.65 : 1);
    tf.set(t, v);
    squared += v * v;
  }
  const length = Math.sqrt(squared) || 1;
  for (const [k, v] of tf) tf.set(k, v / length);
  return tf;
}
const vectors = counts.map(unit);
export function lexical(text: string) {
  const query: Sparse = new Map();
  for (const t of terms(text)) query.set(t, (query.get(t) ?? 0) + 1);
  unit(query);
  return vectors.map((vec) => {
    let sum = 0;
    for (const [k, v] of query) sum += v * (vec.get(k) ?? 0);
    return sum;
  });
}
