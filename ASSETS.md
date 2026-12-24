# Изображения сайта — что добавить

> **Формат: WebP.** Все растровые картинки сайта хранятся и подключаются в коде
> как `.webp` (в ~10 раз легче PNG при том же виде). Экспортируйте из Figma
> PNG (2x) или JPG, затем конвертируйте:
> `npx sharp-cli -i картинка.png -o картинка.webp -f webp -q 82`
> Ширина больше 1600px не нужна — при конвертации уменьшайте:
> добавьте `resize 1600` (см. `npx sharp-cli --help`).

Сайт работает без этих файлов (показываются аккуратные плейсхолдеры-градиенты),
но для полного совпадения с макетом экспортируйте картинки из Figma и положите
их по путям ниже. В Figma: выделить фрейм/изображение → панель **Export** справа →
формат **PNG (2x)** или **JPG** → Export, затем конвертация в WebP (см. выше).

## Логотипы (уже на месте)
- `public/images/bauman-shield.svg` — герб МГТУ ✅
- `public/images/iu3-arc.svg` — синяя дуга метки «ИУ-3» ✅

## Главная страница
- `public/images/hero-statue.png` — скульптура в hero (правый блок)
- `public/images/directions-statue.png` — скульптура в секции «Основные направления»
- `public/images/news/1.jpg`, `2.jpg`, `3.jpg` — обложки новостей
- `public/images/companies/*.svg` — логотипы компаний-работодателей
  (сейчас выводятся текстом; чтобы заменить на логотипы — положите SVG/PNG
  и подставьте `<img>` в `app/components/home/Companies.tsx`)

## Преподаватели
Фото по slug из `lib/pages.ts` (поле `slug`):
- `public/images/faculty/alfimcev.jpg`
- `public/images/faculty/tihomirova.jpg`
- `public/images/faculty/loktev.jpg`
- `public/images/faculty/alimkina.jpg`
- `public/images/faculty/amurskiy.jpg`
- `public/images/faculty/asmaryan.jpg`
- `public/images/faculty/babkin.jpg`
- `public/images/faculty/baskakov.jpg`
- `public/images/faculty/bolshakov.jpg`
- `public/images/faculty/borovik.jpg`
- `public/images/faculty/varfolomeev.jpg`

## Лаборатории
- `public/images/labs/hero.jpg` — изображение в hero страницы «Лаборатории»

## Шрифты (опционально, для точного совпадения)
Макет использует коммерческие **Druk Text Wide Cyr** и **ALS Sector**.
Сейчас подключены бесплатные аналоги (Russo One / Golos Text). Чтобы поставить
оригиналы — положите `.woff2` в `public/fonts/` и раскомментируйте `@font-face`
в начале `app/globals.css`.

## Выдающиеся выпускники (раздел /alumni)

Раздел свёрстан, данные — заготовка в `lib/pages.ts` (массив `ALUMNI`).
Что нужно от кафедры, чтобы он ожил:

1. **Анкеты выпускников**: ФИО, год выпуска, текущая роль и место работы,
   направление (Разработка / Данные и ИИ / Сети и телеком / Наука и R&D),
   3–4 технологии.
2. **Фото** — `public/images/alumni/<slug>.webp` (портрет 4:5, как у преподавателей).
   Пока фото нет, показываются инициалы на фирменном синем градиенте.
3. **Путь после выпуска** (`path`) — по одному шагу на этап: год, заголовок,
   короткое описание. Выводится вертикальным таймлайном на странице выпускника.
4. **Цитата** (`quote`) — только реальные слова выпускника из анкеты или интервью.
   Пустое поле просто не выводится.

Slug задаёт адрес страницы: `/alumni/<slug>` — латиницей, например `ivanov-2014`.
