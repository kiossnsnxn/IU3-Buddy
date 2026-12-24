import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { basename, join, resolve } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { DOCUMENTS, type Passage } from "../lib/buddy/knowledge";

const root = resolve(__dirname, "../../ml");
const read = (name: string) => readFileSync(join(root, name));
const manifest = JSON.parse(read("assets.json").toString()) as {
  model: string;
  revision: string;
  dimensions: number;
  files: Record<string, string>;
};
const dim = manifest.dimensions;
const sha = (v: Buffer | string) => createHash("sha256").update(v).digest("hex");
function checked(name: string) {
  const raw = read("weights/" + basename(name));
  if (sha(raw) !== manifest.files[name]) throw Error("Повреждён файл E5 " + basename(name));
  return raw;
}
type Tensor = { data: Float32Array; dims: number[] };
type Session = { run: (x: Record<string, unknown>) => Promise<Record<string, Tensor>> };
type Runtime = {
  Tokenizer: new (t: unknown, c: unknown) => { encode: (s: string) => { ids: number[] } };
  ort: {
    env: { wasm: { numThreads: number } };
    Tensor: new (t: string, b: BigInt64Array, shape: number[]) => unknown;
    InferenceSession: { create: (raw: Uint8Array, o: object) => Promise<Session> };
  };
};
type Encode = (text: string) => Promise<Float32Array>;
async function encoder(): Promise<Encode> {
  const { ort, Tokenizer } = createRequire(__filename)(join(root, "runtime/inference.cjs")) as Runtime;
  ort.env.wasm.numThreads = 1;
  const tokenizer = new Tokenizer(
    JSON.parse(checked("tokenizer.json").toString()),
    JSON.parse(checked("tokenizer_config.json").toString()),
  );
  const model = await ort.InferenceSession.create(checked("onnx/model_quantized.onnx"), {
    executionProviders: ["wasm"],
  });
  return async (text: string) => {
    const tokens = tokenizer.encode(text.normalize("NFC")).ids;
    const ids = tokens.length > 512 ? [...tokens.slice(0, 511), tokens[tokens.length - 1]] : tokens;
    const n = ids.length;
    const tensor = (a: BigInt64Array) => new ort.Tensor("int64", a, [1, n]);
    const output = await model.run({
      input_ids: tensor(BigInt64Array.from(ids, BigInt)),
      attention_mask: tensor(new BigInt64Array(n).fill(BigInt(1))),
      token_type_ids: tensor(new BigInt64Array(n)),
    });
    const hidden = output.last_hidden_state;
    if (hidden.dims[1] !== n || hidden.dims[2] !== dim) throw Error("Неверный размер вектора");
    // В пакете ровно один текст, дополнения до общей длины нет. Усредняем все токены.
    const v = new Float32Array(dim);
    for (let k = 0; k < n; k++) for (let i = 0; i < dim; i++) v[i] += hidden.data[k * dim + i] / n;
    const norm = Math.hypot(...v);
    if (!Number.isFinite(norm) || !norm) throw Error("Некорректный вектор E5");
    for (let i = 0; i < dim; i++) v[i] /= norm;
    return v;
  };
}
export const passageText = (d: Passage) => "passage: " + d.label + ". " + d.keys + ". " + d.text;
const fingerprint = () => sha(JSON.stringify([manifest, DOCUMENTS.map((d) => [d.id, passageText(d)])]));
export async function buildIndex() {
  const encode = await encoder();
  const all = new Float32Array(DOCUMENTS.length * dim);
  for (let i = 0; i < DOCUMENTS.length; i++) {
    all.set(await encode(passageText(DOCUMENTS[i])), i * dim);
    if ((i + 1) % 25 === 0) console.log(i + 1, "/", DOCUMENTS.length);
  }
  const raw = Buffer.from(all.buffer);
  const meta = {
    sha256: sha(raw),
    fingerprint: fingerprint(),
    count: DOCUMENTS.length,
    dimensions: dim,
    model: manifest.model,
  };
  writeFileSync(join(root, "passages.f32"), raw);
  writeFileSync(join(root, "index.json"), JSON.stringify(meta, null, 2) + "\n");
  console.log("Индекс E5 готов", meta.count, dim);
}
type Search = (q: string) => Promise<number[]>;
async function load(): Promise<Search> {
  const meta = JSON.parse(read("index.json").toString());
  const data = read("passages.f32");
  if (
    meta.fingerprint !== fingerprint() ||
    sha(data) !== meta.sha256 ||
    data.length !== DOCUMENTS.length * dim * 4
  )
    throw Error("Индекс E5 устарел. Выполни npm run index");
  const matrix = new Float32Array(data.buffer, data.byteOffset, data.byteLength / 4);
  const encode = await encoder();
  // Косинус для нормированных векторов равен скалярному произведению.
  return async (q: string) => {
    const query = await encode("query: " + q.trim());
    return DOCUMENTS.map((_, idx) => {
      let score = 0;
      for (let i = 0; i < dim; i++) score += query[i] * matrix[idx * dim + i];
      return score;
    });
  };
}
let engine: Promise<Search | undefined> | undefined;
let state = "загрузка";
export const engineStatus = () => state;
export function warmup() {
  if (!engine)
    engine = (async () => {
      if (process.env.IU3_TFIDF_ONLY === "1") {
        state = "TF-IDF";
        return;
      }
      try {
        const run = await load();
        state = "TF-IDF + E5";
        return run;
      } catch (err) {
        console.warn("Локальный поиск TF-IDF.", err instanceof Error ? err.message : "Ошибка E5");
        state = "TF-IDF";
      }
    })();
  return engine;
}
export async function semantic(q: string) {
  const search = await warmup();
  if (!search) return;
  try {
    return await search(q);
  } catch {
    console.warn("Ошибка поиска E5, использован TF-IDF.");
    return;
  }
}
