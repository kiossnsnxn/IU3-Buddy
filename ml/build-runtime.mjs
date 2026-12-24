// Пересборка переносимой среды для Node.js. В готовой сборке уже есть runtime.
import { build } from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
const resolve = createRequire(import.meta.url).resolve;
const dist = path.dirname(resolve("onnxruntime-web"));
fs.mkdirSync("ml/runtime", { recursive: true });
for (const ext of ["wasm", "mjs"]) {
  const name = "ort-wasm-simd-threaded." + ext;
  fs.copyFileSync(path.join(dist, name), "ml/runtime/" + name);
}
await build({
  stdin: {
    contents: `exports.ort = require("onnxruntime-web"); exports.Tokenizer = require("@huggingface/tokenizers").Tokenizer;`,
    resolveDir: path.resolve("ml"),
  },
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node22",
  outfile: "ml/runtime/inference.cjs",
  legalComments: "eof",
});
