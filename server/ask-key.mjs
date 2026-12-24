import { createInterface } from "node:readline";
import { Writable } from "node:stream";

// Только интерактивный терминал. Ключ не пишется на диск и не передаётся аргументом процесса.
export async function askKey() {
  if (!process.stdin.isTTY)
    throw Error("Запусти npm run gigachat в обычном терминале или задай GIGACHAT_AUTH_KEY в .env.local.");
  const silent = new Writable({
    write(_bytes, _enc, callback) {
      callback();
    },
  });
  const rl = createInterface({ input: process.stdin, output: silent, terminal: true, historySize: 0 });
  try {
    console.log("GigaChat-2-Pro · ввод скрыт. Ключ будет действовать только до остановки сервера.");
    process.stdout.write("Вставь Authorization Key и нажми Enter > ");
    const key = await new Promise((resolve, reject) => {
      rl.once("SIGINT", () => reject(Error("Ввод отменён.")));
      rl.once("close", () => reject(Error("Ввод отменён.")));
      rl.question("", (value) => resolve(value.trim().replace(/^Basic\s+/i, "")));
    });
    if (!/^[A-Za-z0-9+/_-]{16,}={0,2}$/.test(key))
      throw Error("Проверь Authorization Key из раздела «Настройки API».");
    return key;
  } finally {
    rl.close();
    process.stdout.write("\n");
  }
}
