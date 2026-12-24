/**
 * Санитайзер HTML описаний событий: текст приходит со сторонних сайтов
 * (bmstu.ru, спортклуб), поэтому оставляем только безопасную разметку —
 * абзацы, списки, выделение и ссылки http(s)/mailto. Работает в браузере.
 */

const ALLOWED = new Set([
  "P", "BR", "UL", "OL", "LI", "B", "STRONG", "I", "EM", "U", "A", "H2", "H3", "H4", "BLOCKQUOTE", "SPAN", "DIV",
]);
const DROP_WITH_CONTENT = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "NOSCRIPT", "TEMPLATE", "SVG", "MATH"]);

function clean(node: Node, doc: Document): Node[] {
  if (node.nodeType === Node.TEXT_NODE) return [doc.createTextNode(node.textContent ?? "")];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const el = node as Element;
  const tag = el.tagName.toUpperCase();
  if (DROP_WITH_CONTENT.has(tag)) return [];
  const children = Array.from(el.childNodes).flatMap((c) => clean(c, doc));
  if (!ALLOWED.has(tag)) return children;
  // span/div превращаем в чистые обёртки без атрибутов
  const out = doc.createElement(tag === "DIV" ? "p" : tag.toLowerCase());
  if (tag === "A") {
    const href = (el.getAttribute("href") ?? "").trim();
    let safe: string | null = null;
    try {
      const url = new URL(href, "https://bmstu.ru/");
      if (["http:", "https:", "mailto:"].includes(url.protocol)) safe = url.href;
    } catch {
      safe = null;
    }
    if (!safe) return children;
    out.setAttribute("href", safe);
    out.setAttribute("target", "_blank");
    out.setAttribute("rel", "noopener noreferrer");
  }
  children.forEach((c) => out.appendChild(c));
  return [out];
}

export function sanitizeHTML(html: string): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const out = doc.createElement("div");
  Array.from(doc.body.childNodes)
    .flatMap((c) => clean(c, doc))
    .forEach((c) => out.appendChild(c));
  // Пустые абзацы-распорки (<p>&nbsp;</p>) убираем
  out.querySelectorAll("p").forEach((p) => {
    if (!p.textContent?.trim() && !p.querySelector("br")) p.remove();
  });
  return out.innerHTML;
}
