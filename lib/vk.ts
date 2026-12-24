/**
 * Загрузка последних новостей из VK-группы кафедры ИУ-3 (iu3bmstu).
 * Используется тот же service-токен и группа, что и в мобильном приложении IU3.
 *
 * Статический сайт → данные тянем из браузера. VK не отдаёт CORS-заголовки,
 * поэтому используем JSONP (VK поддерживает параметр &callback=).
 *
 * Токен — публичный VK service token (read-only доступ к открытой стене),
 * тот же, что зашит в приложении. Чтобы заменить — правьте здесь.
 */

export const VK = {
  token: "f0f6034af0f6034af0f6034a5bf3cd1ab7ff0f6f0f6034a98297327b09f8cd142e08a72",
  ownerId: -5090, // группа iu3bmstu
  apiVersion: "5.199",
  groupUrl: "https://vk.com/iu3bmstu",
};

export type VkNewsItem = {
  id: number;
  url: string;
  date: string;
  title: string;
  image: string | null;
  text: string;
  images: string[];
};

let jsonpSeq = 0;

/**
 * JSONP-запрос (обходит отсутствие CORS у VK API). Работает только в браузере.
 * Используется и новостями, и афишей (lib/events). Счётчик в имени колбэка
 * не даёт параллельным запросам затереть друг друга; по таймауту запрос
 * считается неудачным, а поздний ответ VK уходит в пустую функцию.
 */
export function jsonp(url: string, timeoutMs = 15000): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const cb = "__vkcb_" + (jsonpSeq++).toString(36) + "_" + Date.now().toString(36);
    const script = document.createElement("script");
    const w = window as unknown as Record<string, unknown>;
    let done = false;
    const finish = () => {
      done = true;
      clearTimeout(timer);
      w[cb] = () => {};
      script.remove();
      // Удаляем колбэк чуть позже: скрипт мог уже начать выполняться
      setTimeout(() => delete w[cb], 30000);
    };
    const timer = setTimeout(() => {
      if (done) return;
      finish();
      reject(new Error("VK JSONP timeout"));
    }, timeoutMs);
    w[cb] = (data: unknown) => {
      if (done) return;
      finish();
      resolve(data);
    };
    script.onerror = () => {
      if (done) return;
      finish();
      reject(new Error("VK JSONP request failed"));
    };
    script.src = url + (url.includes("?") ? "&" : "?") + "callback=" + cb;
    document.body.appendChild(script);
  });
}

function formatDate(unix: number): string {
  const d = new Date(unix * 1000);
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/* ── Заголовок и текст новости — та же логика, что в приложении IU3
   (NewsPost.headlineText / article в NewsModels.swift) ── */

/** Сокращения, после которых точка не заканчивает предложение. */
const ABBREVIATIONS = new Set([
  "им", "гг", "ул", "пр", "просп", "пер", "наб", "пл", "ст", "ауд", "корп", "стр", "каб", "эт",
  "проф", "акад", "доц", "канд", "техн", "наук", "зав", "зам", "тел", "руб", "тыс", "млн", "млрд",
  "мин", "сек", "напр", "др", "см", "вкл", "max", "min",
]);

const EMOJI_RE = /\p{Emoji_Presentation}/u;
const LETTER_RE = /\p{L}/u;

/**
 * Индекс конца первого предложения в строке (символ . ? ! или эмодзи,
 * после которого идёт пробел). Первые 15 символов пропускаем, чтобы
 * не резать на «Т.е.»; точку после инициалов и сокращений не считаем.
 */
function firstSentenceEnd(line: string): number | null {
  const chars = Array.from(line);
  for (let i = 15; i < chars.length - 1; i++) {
    const ch = chars[i];
    if (chars[i + 1] !== " ") continue;
    if (EMOJI_RE.test(ch)) {
      const following = chars.slice(i + 1).join("").trimStart()[0];
      if (following && following === following.toUpperCase() && following !== following.toLowerCase()) {
        return chars.slice(0, i + 1).join("").length - 1;
      }
      continue;
    }
    if (!".?!".includes(ch)) continue;
    if (ch === ".") {
      let j = i - 1;
      let word = "";
      while (j >= 0 && LETTER_RE.test(chars[j])) word = chars[j--] + word;
      if (word.length === 1 || ABBREVIATIONS.has(word.toLowerCase())) continue;
    }
    return chars.slice(0, i + 1).join("").length - 1;
  }
  return null;
}

/** Строка — «голая» ссылка без текста. */
function isBareLink(line: string): boolean {
  const l = line.trim().toLowerCase();
  return !l.includes(" ") && (l.startsWith("http://") || l.startsWith("https://") || l.startsWith("www."));
}

const VK_WALL_LINK = /^(?:https?:\/\/)?(?:m\.)?vk\.(?:com|ru)\/wall(-?\d+_\d+)\/?$/i;

/**
 * Если пост целиком состоит из ссылок на другие посты VK (репост ссылкой,
 * как «https://m.vk.ru/wall-5562_4680»), возвращает их id — текст подтянем оттуда.
 */
function linkedVkPostIds(text: string): string[] {
  const lines = text.split("\n").map((s) => s.trim()).filter(Boolean);
  const ids = lines.map((l) => l.match(VK_WALL_LINK)?.[1]).filter((x): x is string => !!x);
  return lines.length > 0 && ids.length === lines.length ? ids : [];
}

/** Ссылки в начале поста и текст без них. */
function splitLeadingLinks(text: string): { links: string[]; body: string } {
  const lines = text.split("\n");
  let i = 0;
  const links: string[] = [];
  while (i < lines.length && (!lines[i].trim() || isBareLink(lines[i]))) {
    if (lines[i].trim()) links.push(lines[i].trim());
    i++;
  }
  return { links, body: lines.slice(i).join("\n").trim() };
}

/**
 * Заголовок = первое предложение первой строки (без ведущих эмодзи и
 * значков), текст = всё остальное. Если текста нет, а есть только внешняя
 * ссылка, — в заголовок идёт её домен.
 */
function makeArticle(text: string): { title: string; body: string } {
  const { links, body: rest } = splitLeadingLinks(text);
  const linkTail = links.join("\n");
  if (!rest) {
    const isVk = links.length > 0 && links.every((l) => VK_WALL_LINK.test(l));
    const host = !isVk && links[0]
      ? links[0].replace(/^(https?:\/\/)?(www\.)?/i, "").split(/[/?]/)[0]
      : "";
    return { title: host, body: linkTail };
  }
  const nl = rest.indexOf("\n");
  let headline = (nl === -1 ? rest : rest.slice(0, nl)).trim();
  const paragraphs = [nl === -1 ? "" : rest.slice(nl).trim()];
  const end = firstSentenceEnd(headline);
  if (end !== null) {
    paragraphs.unshift(headline.slice(end + 1).trim());
    headline = headline.slice(0, end + 1);
  }
  paragraphs.push(linkTail);
  // Срезаем ведущие эмодзи и значки, оставляя кавычки
  headline = headline.replace(/^[^\p{L}\p{N}«"]+/u, "").replace(/\s+/g, " ");
  if (headline.length > 160) headline = headline.slice(0, 157).trimEnd() + "…";
  return { title: headline, body: paragraphs.filter(Boolean).join("\n\n") };
}

type VkSize = { url: string; width: number; height: number };
type VkPhoto = { sizes?: VkSize[] };
type VkAttachment = { type: string; photo?: VkPhoto };

/**
 * Выбор размера фото: наименьший, который ещё покрывает целевую ширину.
 * Раньше брался максимальный размер (до 2560px) — карточки в 200–400px
 * грузили сотни килобайт на каждую. Теперь ~в 5–10 раз меньше трафика.
 */
function pickSize(sizes: VkSize[], targetWidth: number): string | null {
  const sorted = [...sizes].sort((a, b) => a.width - b.width);
  const fit = sorted.find((s) => s.width >= targetWidth);
  return (fit ?? sorted[sorted.length - 1])?.url ?? null;
}

/** Все фото поста (размер подобран под ширину карточек/галереи). */
function allPhotos(attachments: VkAttachment[] | undefined, targetWidth = 800): string[] {
  if (!attachments) return [];
  return attachments
    .filter((a) => a.type === "photo" && a.photo?.sizes?.length)
    .map((a) => pickSize(a.photo!.sizes as VkSize[], targetWidth))
    .filter((u): u is string => !!u);
}

/** Очистка текста поста от вики-разметки VK ([club123|Имя] → Имя). */
function cleanText(text: string): string {
  return text.replace(/\[(?:club|id|public)\d+\|([^\]]+)\]/g, "$1").trim();
}

type VkPost = {
  id: number;
  date: number;
  text?: string;
  marked_as_ads?: number;
  attachments?: VkAttachment[];
  copy_history?: { text?: string; attachments?: VkAttachment[] }[];
};

function mapPost(p: VkPost, linkedText = ""): VkNewsItem | null {
  const repost = p.copy_history?.[0];
  const own = (p.text || repost?.text || "").trim();
  const rawText = cleanText(linkedText ? `${own}\n\n${linkedText}` : own);
  const { title, body } = makeArticle(rawText);
  const ownImages = allPhotos(p.attachments);
  const images = ownImages.length ? ownImages : allPhotos(repost?.attachments);
  if (!title && images.length === 0) return null;
  return {
    id: p.id,
    url: `https://vk.com/wall${VK.ownerId}_${p.id}`,
    date: formatDate(p.date),
    title: title || "Новость кафедры ИУ-3",
    image: images[0] ?? null,
    text: body,
    images,
  };
}

/**
 * Для постов-ссылок на другие посты VK подтягивает текст этих постов одним
 * запросом wall.getById и собирает карточки. Если запрос не удался —
 * карточки строятся как есть (заголовок «Новость кафедры ИУ-3»).
 */
async function mapPosts(posts: VkPost[]): Promise<VkNewsItem[]> {
  const idsByPost = new Map(posts.map((p) => [p.id, linkedVkPostIds(p.text ?? "")]));
  const allIds = [...new Set([...idsByPost.values()].flat())];
  const linked = new Map<string, string>();
  if (allIds.length) {
    try {
      const url =
        `https://api.vk.com/method/wall.getById?posts=${allIds.join(",")}` +
        `&access_token=${VK.token}&v=${VK.apiVersion}`;
      const data = (await jsonp(url)) as { response?: VkPost[] | { items?: VkPost[] } };
      const list = Array.isArray(data.response) ? data.response : (data.response?.items ?? []);
      for (const lp of list as (VkPost & { owner_id?: number })[]) {
        const text = lp.text || lp.copy_history?.[0]?.text || "";
        if (lp.owner_id !== undefined && text) linked.set(`${lp.owner_id}_${lp.id}`, text);
      }
    } catch {
      // без текста связанных постов — просто покажем карточку как есть
    }
  }
  return posts
    .map((p) => {
      const text = (idsByPost.get(p.id) ?? []).map((id) => linked.get(id)).filter(Boolean).join("\n\n");
      return mapPost(p, text);
    })
    .filter((x): x is VkNewsItem => x !== null);
}

// Кэш новостей на вкладку: навигация главная ↔ новости не дёргает VK повторно.
const CACHE_TTL_MS = 5 * 60 * 1000;

function readCache(key: string): VkNewsItem[] | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { ts, items } = JSON.parse(raw) as { ts: number; items: VkNewsItem[] };
    return Date.now() - ts < CACHE_TTL_MS ? items : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, items: VkNewsItem[]) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), items }));
  } catch {
    // приватный режим/переполнение — просто работаем без кэша
  }
}

/** Получить последние новости из стены группы. */
/**
 * Один пост по его id. Нужен для страницы новости: если пост уже уехал
 * за пределы последней выборки, список его не содержит, и карточка была пустой.
 */
export async function fetchVkPost(id: number): Promise<VkNewsItem | null> {
  const url =
    `https://api.vk.com/method/wall.getById?posts=${VK.ownerId}_${id}` +
    `&extended=0&access_token=${VK.token}&v=${VK.apiVersion}`;
  const data = (await jsonp(url)) as {
    response?: VkPost[] | { items?: VkPost[] };
    error?: unknown;
  };
  if (data.error || !data.response) return null;
  const list = Array.isArray(data.response) ? data.response : (data.response.items ?? []);
  const post = list[0];
  return post ? ((await mapPosts([post]))[0] ?? null) : null;
}

export async function fetchVkNews(count = 8): Promise<VkNewsItem[]> {
  const cacheKey = `iu3-vknews-v2-${count}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const url =
    `https://api.vk.com/method/wall.get?owner_id=${VK.ownerId}` +
    `&count=${count}&extended=1&access_token=${VK.token}&v=${VK.apiVersion}`;
  const data = (await jsonp(url)) as { response?: { items?: VkPost[] }; error?: unknown };
  if (data.error || !data.response?.items) {
    throw new Error("VK API error");
  }
  const seen = new Set<number>();
  const items = (await mapPosts(data.response.items.filter((p) => p.marked_as_ads !== 1)))
    // VK может вернуть закреплённый пост дважды — убираем дубли по id
    .filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
  writeCache(cacheKey, items);
  return items;
}
