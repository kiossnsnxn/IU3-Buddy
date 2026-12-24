import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Полностью статический экспорт: на выходе обычные HTML/CSS/JS в папке out/.
  // Кладётся на любой хостинг (nginx, Apache, общий хостинг) без Node-сервера и Docker.
  output: "export",
  // Для статики оптимизатор изображений Next недоступен — отдаём картинки как есть.
  images: { unoptimized: true },
  // Чистые URL вида /about/ вместо /about.html — удобно для статического хостинга.
  trailingSlash: true,
};

export default nextConfig;
