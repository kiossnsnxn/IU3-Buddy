import { randomUUID, X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import { request as post } from "node:https";
import { resolve } from "node:path";
import { rootCertificates } from "node:tls";

const oauth = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth";
const chat = "https://api.giga.chat/v1/chat/completions";
const fingerprint =
  "D2:6D:2D:02:31:B7:C3:9F:92:CC:73:85:12:BA:54:10:35:19:E4:40:5D:68:B5:BD:70:3E:97:88:CA:8E:CF:31";

export function readRoot() {
  const pem = readFileSync(resolve(__dirname, "../../server/certs/russian-trusted-root-ca.crt"), "utf8");
  const cert = new X509Certificate(pem);
  if (!cert.ca || cert.fingerprint256 !== fingerprint || !cert.verify(cert.publicKey))
    throw Error("Invalid GigaChat CA");
  return cert.toString();
}

type Options = { headers: Record<string, string>; body: string; signal: AbortSignal };
export type Transport = (url: string, init: Options) => Promise<Response>;

// Сертификат добавляется только в эти два соединения. Запросы не следуют редиректам.
const send: Transport = (url, init) =>
  new Promise((resolve, reject) => {
    if (url !== oauth && url !== chat) throw Error("Unsupported host");
    const request = post(
      url,
      {
        method: "POST",
        agent: false,
        ca: [...rootCertificates, readRoot()],
        rejectUnauthorized: true,
        headers: { ...init.headers, "Content-Length": Buffer.byteLength(init.body) },
        signal: init.signal,
      },
      (res) => {
        const chunks: Buffer[] = [];
        let n = 0;
        res.on("data", (chunk: Buffer) => {
          n += chunk.length;
          if (n > 1024 * 1024) res.destroy(Error("Response too large"));
          else chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("end", () => {
          const status = res.statusCode || 502;
          resolve(
            new Response(
              status === 204 || status === 205 || status === 304
                ? null
                : Buffer.concat(chunks).toString("utf8"),
              { status },
            ),
          );
        });
      },
    );
    request.on("error", reject);
    request.end(init.body);
  });

export function createGigaClient(transport: Transport = send) {
  let token = "",
    expires = 0,
    lastKey = "",
    busy = false;
  let background: AbortController | undefined;
  let released: Promise<void> = Promise.resolve();
  return async (
    key: string,
    model: string,
    messages: { role: string; content: string }[],
    lowPriority = false,
  ) => {
    // Когда студент пишет первым, освобождаем канал для диалога.
    if (background && !lowPriority) {
      background.abort();
      await released;
    }
    // Один поток Freemium. Другой запрос сразу получит локальный ответ.
    if (busy) return new Response(null, { status: 429 });
    busy = true;
    let release!: () => void;
    released = new Promise<void>((resolve) => {
      release = resolve;
    });
    background = lowPriority ? new AbortController() : undefined;
    const signal = background
      ? AbortSignal.any([background.signal, AbortSignal.timeout(6500)])
      : AbortSignal.timeout(18000);
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (key !== lastKey || !token || Date.now() + 60000 >= expires) {
          const auth = await transport(oauth, {
            signal,
            headers: {
              Authorization: "Basic " + key,
              "Content-Type": "application/x-www-form-urlencoded",
              Accept: "application/json",
              RqUID: randomUUID(),
            },
            body: "scope=GIGACHAT_API_PERS",
          });
          if (!auth.ok) return auth;
          const value = await auth.json();
          if (typeof value?.access_token !== "string" || !value.access_token)
            throw Error("No access token");
          token = value.access_token;
          expires = Number(value.expires_at) || 0;
          lastKey = key;
        }
        const response = await transport(chat, {
          signal,
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            model,
            messages,
            temperature: 0.15,
            max_tokens: lowPriority ? 8 : 550,
            stream: false,
          }),
        });
        if (response.status !== 401) return response;
        token = "";
      }
      return new Response(null, { status: 401 });
    } finally {
      background = undefined;
      busy = false;
      release();
    }
  };
}
export const gigaChat = createGigaClient();
