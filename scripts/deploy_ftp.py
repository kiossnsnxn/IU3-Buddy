#!/usr/bin/env python3
"""Безопасная заливка статического экспорта (out/) на FTP боевого хостинга.

Метод — overlay без удаления: ассеты заливаются первыми, HTML последним.
Так в любой момент времени старый HTML ссылается на ещё существующие старые
чанки, а новый HTML появляется уже после того, как новые ассеты на месте.
Чистка каталога целиком запрещена: она создаёт окно, когда HTML уже есть,
а CSS/JS ещё нет, и сайт грузится без стилей.

Пароль берётся из переменной окружения FTP_PASS (или из файла .ftp-pass
в корне проекта — он в .gitignore).

Запуск:  FTP_PASS='...' python3 scripts/deploy_ftp.py [--dry-run]
"""

from __future__ import annotations

import ftplib
import os
import ssl
import sys
import time
from pathlib import Path

HOST = os.environ.get("FTP_HOST", "77.222.61.195")
USER = os.environ.get("FTP_USER", "widgetsaru")
# Document root домена itbmstu.ru на SpaceWeb (в корне FTP лежат каталоги всех сайтов)
REMOTE_ROOT = os.environ.get("FTP_ROOT", "/itbmstu/public_html")
LOCAL_ROOT = Path(__file__).resolve().parent.parent / "out"

DRY_RUN = "--dry-run" in sys.argv


def read_password() -> str:
    pwd = os.environ.get("FTP_PASS")
    if pwd:
        return pwd.strip()
    pass_file = Path(__file__).resolve().parent.parent / ".ftp-pass"
    if pass_file.exists():
        return pass_file.read_text().strip()
    sys.exit("Нет пароля: задайте FTP_PASS или положите его в .ftp-pass")


def collect_files() -> tuple[list[Path], list[Path]]:
    """Возвращает (ассеты, html) — HTML заливается последним."""
    assets: list[Path] = []
    html: list[Path] = []
    for path in sorted(LOCAL_ROOT.rglob("*")):
        if not path.is_file() or path.name == ".DS_Store":
            continue
        (html if path.suffix == ".html" else assets).append(path)
    return assets, html


def ensure_dir(ftp: ftplib.FTP, remote_dir: str, known: set[str]) -> None:
    """Создаёт удалённый каталог рекурсивно (idempotent)."""
    if remote_dir in known or remote_dir in ("", "/", REMOTE_ROOT):
        return
    parent = os.path.dirname(remote_dir)
    ensure_dir(ftp, parent, known)
    try:
        ftp.mkd(remote_dir)
    except ftplib.error_perm as exc:
        # 550 — каталог уже существует, это нормально
        if not str(exc).startswith("550"):
            raise
    known.add(remote_dir)


def connect() -> ftplib.FTP:
    """Новое соединение по FTPS в пассивном режиме.

    Обычный FTP на этом хостинге обрывает канал данных примерно на 5 КБ:
    крупные файлы доезжают обрезанными и отдаются сайтом с кодом 200.
    По TLS канал данных работает нормально, поэтому шифрование здесь не
    только про безопасность — без него заливка попросту рвётся.
    Активный режим невозможен: мы за NAT, сервер отказывается идти на
    приватный адрес.
    """
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    ftp = ftplib.FTP_TLS(context=ctx)
    ftp.connect(HOST, 21, timeout=180)
    ftp.login(USER, read_password())
    ftp.prot_p()
    ftp.set_pasv(True)
    return ftp


def remote_size(ftp: ftplib.FTP, remote_path: str) -> int | None:
    """Размер файла на сервере или None, если его там нет."""
    try:
        return ftp.size(remote_path)
    except (ftplib.error_perm, ftplib.error_temp):
        return None


def upload(
    ftp: ftplib.FTP,
    files: list[Path],
    label: str,
    known: set[str],
    skip_same_size: bool,
) -> tuple[ftplib.FTP, int, int]:
    """Заливает файлы, переподключаясь при обрыве data-соединения.

    Возвращает (актуальное соединение, залито, пропущено).
    Пропуск по совпадающему размеру нужен для ассетов с хешем в имени:
    их содержимое не меняется, а повторная заливка — лишний риск обрыва.
    """
    total = len(files)
    sent = skipped = 0
    # Хостинг рвёт долгоживущее управляющее соединение, поэтому обновляем его
    # заранее, не дожидаясь таймаута посреди заливки.
    RECONNECT_EVERY = 80

    for i, path in enumerate(files, 1):
        if i % RECONNECT_EVERY == 0:
            try:
                ftp.close()
            except Exception:
                pass
            ftp = connect()
            known.clear()

        rel = path.relative_to(LOCAL_ROOT).as_posix()
        remote_path = f"{REMOTE_ROOT}/{rel}"

        if DRY_RUN:
            sent += 1
            continue

        for attempt in range(6):
            try:
                ensure_dir(ftp, os.path.dirname(remote_path), known)
                if skip_same_size and remote_size(ftp, remote_path) == path.stat().st_size:
                    skipped += 1
                    break
                # Пишем во временный файл и только потом подменяем боевой:
                # обрыв посреди передачи иначе оставляет на сайте обрезанную
                # страницу, которая отдаётся с кодом 200.
                tmp_path = f"{remote_path}.part"
                size = path.stat().st_size
                with path.open("rb") as fh:
                    ftp.storbinary(f"STOR {tmp_path}", fh, blocksize=1 << 16)
                if remote_size(ftp, tmp_path) != size:
                    raise OSError(f"размер после заливки не совпал: {rel}")
                try:
                    ftp.delete(remote_path)
                except ftplib.error_perm:
                    pass
                ftp.rename(tmp_path, remote_path)
                sent += 1
                break
            except (ftplib.error_temp, ftplib.error_proto, OSError, EOFError) as exc:
                if attempt == 5:
                    raise
                print(f"    обрыв на {rel}: {exc} — переподключаюсь")
                try:
                    ftp.close()
                except Exception:
                    pass
                time.sleep(3 * (attempt + 1))
                ftp = connect()
                known.clear()

        if i % 50 == 0 or i == total:
            print(f"  {label}: {i}/{total} (залито {sent}, пропущено {skipped})")

    return ftp, sent, skipped


def verify(ftp: ftplib.FTP, files: list[Path]) -> list[str]:
    """Сверяет размеры на сервере с локальными. Возвращает список расхождений."""
    bad: list[str] = []
    for path in files:
        rel = path.relative_to(LOCAL_ROOT).as_posix()
        try:
            size = remote_size(ftp, f"{REMOTE_ROOT}/{rel}")
        except (OSError, EOFError):
            size = None
        if size != path.stat().st_size:
            bad.append(f"{rel}: на сервере {size}, локально {path.stat().st_size}")
    return bad


def main() -> None:
    if not LOCAL_ROOT.is_dir():
        sys.exit(f"Нет каталога {LOCAL_ROOT} — сначала выполните npm run build")

    assets, html = collect_files()
    print(f"К заливке: {len(assets)} ассетов + {len(html)} HTML → {HOST}{REMOTE_ROOT}")
    if DRY_RUN:
        print("(dry-run: соединение не открывается, файлы не передаются)")
        print(f"Итого файлов: {len(assets) + len(html)}")
        return

    ftp = connect()
    print(f"Подключено: {ftp.getwelcome()}")

    known: set[str] = set()
    try:
        # 1) ассеты — HTML на них будет ссылаться; неизменённые пропускаем
        ftp, n_assets, n_skipped = upload(ftp, assets, "ассеты", known, skip_same_size=True)
        # 2) HTML — последним и всегда целиком, чтобы обновились ссылки на чанки
        ftp, n_html, _ = upload(ftp, html, "HTML", known, skip_same_size=False)
        print(
            f"Залито {n_assets} ассетов "
            f"(пропущено без изменений {n_skipped}) и {n_html} HTML-файлов."
        )

        # Сверка: обрезанный файл отдаётся с кодом 200, поэтому проверяем размеры
        print("Сверяю размеры HTML на сервере…")
        bad = verify(ftp, html)
        if bad:
            print(f"РАСХОЖДЕНИЯ ({len(bad)}):")
            for line in bad[:20]:
                print("  ", line)
            sys.exit(1)
        print("Готово: все HTML-файлы совпадают по размеру.")
    finally:
        try:
            ftp.quit()
        except Exception:
            ftp.close()


if __name__ == "__main__":
    main()
