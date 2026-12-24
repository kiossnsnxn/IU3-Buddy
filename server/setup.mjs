import { copyFileSync, constants } from "node:fs";
import { resolve } from "node:path";

const file = resolve(import.meta.dirname, "../.env.local");
try {
  copyFileSync(resolve(import.meta.dirname, "../.env.example"), file, constants.COPYFILE_EXCL);
  console.log("Создан файл", file);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Текущие настройки сохранены в", file);
}
console.log(
  "Заполни GIGACHAT_AUTH_KEY либо пару YANDEX_API_KEY и YANDEX_FOLDER_ID в редакторе и перезапусти npm start.",
);
