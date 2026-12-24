// Загрузка весов нужна только для облегчённой сборки или восстановления файлов.
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { execFileSync } from "node:child_process";
const base = import.meta.dirname;
const manifest = JSON.parse(readFileSync(join(base, "assets.json"), "utf8"));
const dir = join(base, "weights");
mkdirSync(dir, { recursive: true });
const digest = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
for (const [name, hash] of Object.entries(manifest.files)) {
  const file = join(dir, basename(name));
  if (existsSync(file) && digest(file) === hash) continue;
  console.log("Загружаю " + name + " для локального поиска E5 с huggingface.co…");
  const tmp = file + "." + randomUUID() + ".part";
  let good = false;
  try {
    for (const rev of [manifest.revision, "main"]) {
      try {
        execFileSync(
          process.platform === "win32" ? "curl.exe" : "curl",
          [
            "-q",
            "--proto",
            "=https",
            "--proto-redir",
            "=https",
            "-fL",
            "--connect-timeout",
            "15",
            "--max-time",
            "420",
            "--progress-bar",
            "--output",
            tmp,
            "https://huggingface.co/" + manifest.model + "/resolve/" + rev + "/" + name,
          ],
          { stdio: "inherit" },
        );
        if (digest(tmp) === hash) {
          good = true;
          break;
        }
      } catch {}
    }
    if (!good) {
      console.error("E5 недоступна или файл не прошёл проверку SHA-256. Для поиска остаётся TF-IDF.");
      process.exitCode = 1;
      break;
    }
    renameSync(tmp, file);
  } finally {
    rmSync(tmp, { force: true });
  }
}
