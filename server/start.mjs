// Сервер для показа на ноутбуке. Для готовой сборки достаточно Node.js 22+.
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { answer, parseRequest, config } from "../build/server/answer.js";

import { parseTip, rankTip } from "../build/server/tips.js";

import { warmup, engineStatus } from "../build/server/e5.js";
const root = path.resolve(import.meta.dirname, "..");
const dev = process.argv.includes("--dev");
const host = "127.0.0.1";
const types = {
  html: "text/html; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json",
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  ico: "image/x-icon",
  woff2: "font/woff2",
  woff: "font/woff",
  mp4: "video/mp4",
  pdf: "application/pdf",
  avif: "image/avif",
  gif: "image/gif",
  webm: "video/webm",
  m4v: "video/mp4",
  mp3: "audio/mpeg",
};
function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}
const calls = [];
async function api(req, res) {
  const cfg = config();
  if (req.method === "GET")
    return json(res, 200, {
      retrieval: engineStatus(),
      ai: cfg.ready,
      model: cfg.ready ? cfg.model : null,
    });
  if (req.method !== "POST") return json(res, 405, { error: "method" });
  if (req.headers.origin && req.headers.origin !== "http://" + req.headers.host)
    return json(res, 403, { error: "origin" });
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    return json(res, 415, { error: "json" });
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 32768) return json(res, 413, { error: "size" });
    chunks.push(chunk);
  }
  let input;
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const tip = data?.type === "tip";
    input = tip ? parseTip(data) : parseRequest(data);
    if (tip && input) input.type = "tip";
  } catch {}
  if (!input) return json(res, 400, { error: "request" });
  if (cfg.ready) {
    while (calls.length && calls[0] < Date.now() - 60000) calls.shift();
    if (calls.length >= 20) return json(res, 429, { error: "rate" });
    calls.push(Date.now());
  }
  return json(res, 200, input.type === "tip" ? await rankTip(input, cfg) : await answer(input));
}

async function serve(req, res, url) {
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405);
    res.end();
    return;
  }
  const name = decodeURIComponent(url.pathname);
  if (/[\\\0:]/.test(name) || name.split("/").some((p) => p.startsWith("."))) {
    res.writeHead(400);
    res.end();
    return;
  }
  // В архиве общий public хранится только один раз.
  const file = (name.endsWith("/") ? name + "index.html" : name).slice(1);
  for (const dir of ["out", "public"]) {
    const base = path.join(root, dir);
    const target = path.resolve(base, file);
    if (!target.startsWith(base + path.sep)) continue;
    const stat = await fs.promises.stat(target).catch(() => null);
    if (stat?.isDirectory()) {
      res.writeHead(308, { Location: url.pathname + "/" + url.search });
      res.end();
      return;
    }
    if (!stat?.isFile()) continue;
    const mime = types[path.extname(target).slice(1)] || "application/octet-stream";
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    let start = 0,
      end = stat.size - 1;
    const headers = { "Content-Type": mime, "Accept-Ranges": "bytes" };
    if (range) {
      start = Number(range[1]);
      end = Math.min(end, range[2] ? Number(range[2]) : end);
      if (start > end) {
        res.writeHead(416);
        res.end();
        return;
      }
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + stat.size;
    }
    headers["Content-Length"] = end - start + 1;
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === "HEAD" || !stat.size) {
      res.end();
      return;
    }
    fs.createReadStream(target, { start, end })
      .on("error", () => res.destroy())
      .pipe(res);
    return;
  }
  res.writeHead(404);
  res.end("404");
}

async function start() {
  process.chdir(root);
  if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (process.argv.includes("--gigachat") && !process.env.GIGACHAT_AUTH_KEY?.trim()) {
    const { askKey } = await import("./ask-key.mjs");
    process.env.GIGACHAT_AUTH_KEY = await askKey();
  }
  console.log("Подготовка поиска IU3 Buddy…");
  await warmup();
  console.log("Поиск     " + engineStatus());
  const port = Number(process.env.PORT || 3000);
  if (!dev && !fs.existsSync("out/buddy/index.html")) throw Error("Выполни npm ci и npm run build");
  let handle;
  if (dev) {
    const { default: next } = await import("next");
    const app = next({ dev: true, hostname: host, port });
    await app.prepare();
    handle = app.getRequestHandler();
  }
  const server = http.createServer(async (req, res) => {
    try {
      const allowedHosts = [host, "localhost"].flatMap((h) => [
        h + ":" + port,
        ...(port === 80 ? [h] : []),
      ]);
      if (!allowedHosts.includes(req.headers.host)) {
        res.writeHead(403);
        res.end();
        return;
      }
      const url = new URL(req.url, "http://" + host);
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (url.pathname === "/api/buddy" || url.pathname === "/api/buddy/") await api(req, res);
      else if (handle) await handle(req, res);
      else await serve(req, res, url);
    } catch {
      if (!res.headersSent) json(res, 400, { error: "invalid" });
      else res.destroy();
    }
  });
  server.on("error", (error) => {
    console.error(error.code === "EADDRINUSE" ? "Порт занят. Укажи другой PORT в .env.local." : error.code);
    process.exit(1);
  });
  server.listen(port, host, () => {
    const c = config();
    console.log("Главная     http://" + host + ":" + port + "/");
    console.log("Для защиты  http://" + host + ":" + port + "/?demo=lab");
    console.log(
      "IU3 Buddy  http://" + host + ":" + port + "/buddy/  ·  " + (c.ready ? c.model : "локальный поиск"),
    );
  });
}
start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
