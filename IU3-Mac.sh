#!/bin/bash
# Открывает готовую сборку IU3 Buddy на Mac. Для режима без модели добавь --local.
# Официальный выпуск и контрольные суммы архивов
# https://nodejs.org/en/blog/release/v22.24.0
set -eu
set -o pipefail
umask 077
fail() { printf '\n%s\n' "$1" >&2; exit 1; }
[ "$(uname -s)" = Darwin ] || fail 'Этот файл предназначен для macOS.'
[ "$#" -le 1 ] && { [ "$#" -eq 0 ] || [ "$1" = --local ]; } || fail 'Ключ вводится только по приглашению в терминале. Не добавляй его в команду.'
unset NODE_OPTIONS NODE_PATH
printf 'IU3 Buddy  /  Запуск на Mac\n'
here=$(cd -P "$(dirname "$0")" && pwd)
project_ok() {
  [ -f "$1/server/start.mjs" ] && [ -f "$1/server/ask-key.mjs" ] &&
  [ -f "$1/build/server/gigachat.js" ] && [ -f "$1/out/buddy/index.html" ] &&
  [ -f "$1/package.json" ]
}
project="$here"
if ! project_ok "$project"; then
  printf 'В открывшемся окне выбери распакованную папку IU3-Buddy.\n'
  project=$(/usr/bin/osascript -e 'POSIX path of (choose folder with prompt "Выбери папку IU3-Buddy, внутри которой лежат package.json и папка server")') || exit 1
  if ! project_ok "$project" && project_ok "$project/IU3-Buddy"; then project="$project/IU3-Buddy"; fi
fi
project_ok "$project" || fail 'В выбранной папке нет готовой сборки с GigaChat. Распакуй IU3-Buddy-Start.zip и выбери папку IU3-Buddy.'
printf 'Проект найден. Проверяю Node.js…\n'
nodebin=$(command -v node || true)
usable_node() {
  [ -n "$1" ] && [ -x "$1" ] && "$1" -e 'const [m,n]=process.versions.node.split(".").map(Number); process.exit(m>22 || (m===22 && n>=13) ? 0 : 1)' >/dev/null 2>&1
}
valid_file() {
  [ -f "$1" ] && [ "$(shasum -a 256 < "$1" | awk '{print $1}')" = "$2" ]
}
if ! usable_node "$nodebin"; then
  for f in /opt/homebrew/bin/node /usr/local/bin/node /opt/homebrew/opt/node@22/bin/node /usr/local/opt/node@22/bin/node; do
    if usable_node "$f"; then nodebin="$f"; break; fi
  done
fi
if ! usable_node "$nodebin"; then
  os=$(sw_vers -productVersion)
  if [ "${os%%.*}" -lt 11 ]; then fail "На Mac установлена macOS $os. Для этой версии Node.js нужна macOS 11 или новее."; fi
  cpu=$(uname -m)
  if [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ]; then cpu=arm64; fi
  case "$cpu" in
    arm64)
      arch=arm64
      archive_sum=3c50870c74752340f1413be9b5005f1b1d71dbbe8e1a890a9425568614a75b5b
      binary_sum=4f84c06153e97c218e58201e9730761b0b7490aabc7eb176b3c358eca045ea92 ;;
    x86_64)
      arch=x64
      archive_sum=c31d8e8e0312aa534472f9bbc08745cc00df11ec32038a29a52c34a486478741
      binary_sum=87ba859040228b40d4c9ed4d909a7eab498480c1eb731b4f2eb8f1576221469e ;;
    *) fail "Неизвестный процессор $cpu" ;;
  esac
  name="node-v22.24.0-darwin-$arch"
  cache="$HOME/Library/Caches/IU3-Buddy/$name"
  nodebin="$cache/node"
  if ! valid_file "$nodebin" "$binary_sum"; then
    printf 'Скачиваю Node.js 22.24.0 для %s с nodejs.org (около 50 МБ).\n' "$arch"
    mkdir -p "$cache"
    work=$(mktemp -d "$cache/download.XXXXXXXX")
    clean_download() { rm -f "$work/node.tgz" "$work/$name/bin/node" "$work/$name/LICENSE"; rmdir "$work/$name/bin" "$work/$name" "$work" 2>/dev/null || true; }
    trap clean_download EXIT
    curl --proto '=https' --proto-redir '=https' --fail --location --connect-timeout 20 --max-time 300 --retry 2 --progress-bar "https://nodejs.org/dist/v22.24.0/$name.tar.gz" -o "$work/node.tgz" || fail 'Не удалось скачать Node.js с nodejs.org. Проверь доступ к сайту и повтори запуск.'
    valid_file "$work/node.tgz" "$archive_sum" || fail 'Контрольная сумма архива не совпала. Запуск отменён.'
    tar -xzf "$work/node.tgz" -C "$work" "$name/bin/node" "$name/LICENSE" || fail 'Не удалось распаковать Node.js. Проверь свободное место на диске.'
    valid_file "$work/$name/bin/node" "$binary_sum" || fail 'Проверка файла Node.js не пройдена.'
    mv -f "$work/$name/LICENSE" "$cache/LICENSE"
    mv -f "$work/$name/bin/node" "$nodebin"
    clean_download
    trap - EXIT
  fi
  usable_node "$nodebin" || fail "Не удалось запустить Node.js на macOS $os, процессор $cpu."
fi
cd "$project"
if [ ! -f ml/weights/model_quantized.onnx ]; then "$nodebin" ml/download.mjs || printf "Продолжаю с TF-IDF.\n"; fi
printf 'Node.js %s. Для остановки нажми Ctrl+C.\n' "$("$nodebin" --version)"
# Сервер слушает только локальный адрес. Ключ читает скрытым вводом сам сервер.
export PORT=3000
if [ "${1:-}" = --local ]; then
  export GIGACHAT_AUTH_KEY='' YANDEX_API_KEY=''
  exec "$nodebin" server/start.mjs
fi
exec "$nodebin" server/start.mjs --gigachat
