#!/usr/bin/env node
/**
 * Экспорт изображений из Figma через REST API (не упирается в лимит MCP).
 *
 * Запуск:
 *   1) Создайте Personal Access Token: Figma → внизу слева аватар → Settings →
 *      вкладка Security → Personal access tokens → Generate new token
 *      (scope «File content: read» достаточно).
 *   2) Передайте токен скрипту, не светя его в истории. Любой способ:
 *        export FIGMA_TOKEN=figd_xxx   &&   node scripts/figma-export.mjs
 *      или положите токен в файл .figma-token (он в .gitignore) и просто:
 *        node scripts/figma-export.mjs
 *
 * Дубликат файла макета: fileKey = Cr0g3gzc5DX47QNEPgG48a
 */

import { writeFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const FILE_KEY = "Cr0g3gzc5DX47QNEPgG48a";
const OUT_ROOT = "public/images";

// node-id → { path, scale }. Узлы взяты из метаданных макета.
const ASSETS = [
  // Скульптуры и hero
  { id: "2686:9263", path: "hero-statue.png", scale: 2 },        // IMG скульптура в hero
  { id: "2686:9430", path: "directions-statue.png", scale: 2 },  // скульптура «Основные направления»
  { id: "2686:9287", path: "code-3d.png", scale: 2 },            // 3D-иконка кода («Добро пожаловать»)
  { id: "2686:9316", path: "stats-statue.png", scale: 3 },       // 3D статуя+книга+шестерёнка (карточка «60»)
  { id: "2686:9299", path: "stats-avatars.png", scale: 3 },      // ряд аватаров выпускников (карточка «75%»)

  // Новости (Rectangle 35 внутри карточек)
  { id: "2686:9325", path: "news/1.jpg", scale: 2 },
  { id: "2686:9330", path: "news/2.jpg", scale: 2 },
  { id: "2686:9335", path: "news/3.jpg", scale: 2 },

  // Логотипы компаний (image 17–26)
  { id: "2686:9351", path: "companies/1.png", scale: 3 },
  { id: "2686:9353", path: "companies/2.png", scale: 3 },
  { id: "2686:9355", path: "companies/3.png", scale: 3 },
  { id: "2686:9357", path: "companies/4.png", scale: 3 },
  { id: "2686:9359", path: "companies/5.png", scale: 3 },
  { id: "2686:9361", path: "companies/6.png", scale: 3 },
  { id: "2686:9363", path: "companies/7.png", scale: 3 },
  { id: "2686:9365", path: "companies/8.png", scale: 3 },
  { id: "2686:9367", path: "companies/9.png", scale: 3 },

  // Фото преподавателей (Rectangle 6417 на странице «преподавательский состав»).
  // Часть карточек в макете без фото — экспортируется пустой квадрат, такие можно
  // удалить, тогда покажется аватар с инициалами (компонент Avatar).
  { id: "2687:14225", path: "faculty/alfimcev.png", scale: 2 },
  { id: "2687:14229", path: "faculty/tihomirova.png", scale: 2 },
  { id: "2687:14233", path: "faculty/loktev.png", scale: 2 },
  { id: "2687:14241", path: "faculty/alimkina.png", scale: 2 },
  { id: "2687:14245", path: "faculty/amurskiy.png", scale: 2 },
  { id: "2687:14249", path: "faculty/asmaryan.png", scale: 2 },
  { id: "2687:14253", path: "faculty/babkin.png", scale: 2 },
  { id: "2687:14257", path: "faculty/baskakov.png", scale: 2 },
  { id: "2687:14261", path: "faculty/bolshakov.png", scale: 2 },
  { id: "2687:14265", path: "faculty/borovik.png", scale: 2 },
  { id: "2687:14269", path: "faculty/varfolomeev.png", scale: 2 },
];

async function getToken() {
  if (process.env.FIGMA_TOKEN) return process.env.FIGMA_TOKEN.trim();
  try {
    return (await readFile(".figma-token", "utf8")).trim();
  } catch {
    console.error(
      "✗ Нет токена. Задайте FIGMA_TOKEN=... или положите его в файл .figma-token"
    );
    process.exit(1);
  }
}

async function main() {
  const token = await getToken();
  const headers = { "X-Figma-Token": token };

  // Группируем по масштабу — REST требует единый scale на запрос
  const scales = [...new Set(ASSETS.map((a) => a.scale))];
  const urlMap = {};

  for (const scale of scales) {
    const group = ASSETS.filter((a) => a.scale === scale).map((a) => a.id);
    const api = `https://api.figma.com/v1/images/${FILE_KEY}?ids=${encodeURIComponent(
      group.join(",")
    )}&format=png&scale=${scale}`;
    const res = await fetch(api, { headers });
    if (!res.ok) {
      console.error(`✗ Figma API ${res.status}: ${await res.text()}`);
      process.exit(1);
    }
    const json = await res.json();
    if (json.err) {
      console.error(`✗ Figma API error: ${json.err}`);
      process.exit(1);
    }
    Object.assign(urlMap, json.images);
  }

  let ok = 0;
  for (const asset of ASSETS) {
    const url = urlMap[asset.id];
    if (!url) {
      console.warn(`• пропуск ${asset.path}: нет рендера для ${asset.id}`);
      continue;
    }
    const img = await fetch(url);
    const buf = Buffer.from(await img.arrayBuffer());
    const out = join(OUT_ROOT, asset.path);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, buf);
    console.log(`✓ ${asset.path} (${(buf.length / 1024).toFixed(0)} КБ)`);
    ok++;
  }
  console.log(`\nГотово: ${ok}/${ASSETS.length} изображений в ${OUT_ROOT}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
