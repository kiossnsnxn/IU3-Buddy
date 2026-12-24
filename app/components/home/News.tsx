"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "../Container";
import { NEWS } from "@/lib/content";
import { fetchVkNews, VK, type VkNewsItem } from "@/lib/vk";

// Запасные новости (показываются, если VK недоступен)
const FALLBACK: VkNewsItem[] = NEWS.map((n, i) => ({
  id: -(i + 1),
  url: VK.groupUrl,
  date: n.date,
  title: n.title,
  image: `/images/news/${i + 1}.webp`,
  text: n.title,
  images: [`/images/news/${i + 1}.webp`],
}));

export function News() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<VkNewsItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchVkNews(12)
      .then((news) => {
        if (alive) {
          setItems(news);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const scrollBy = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 460, behavior: "smooth" });
  };

  const cards = items.length ? items : FALLBACK;

  return (
    <section className="py-14 lg:py-20">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-[26px] leading-tight sm:text-[30px] lg:text-[34px]">
            Последние события
          </h2>
          {/* На мобильном кнопка переезжает под список (как в макете) */}
          <Link
            href="/news"
            className="hidden rounded-2xl border border-primary/25 px-7 py-3 text-[15px] font-semibold text-primary transition-colors hover:bg-primary/5 sm:inline-block"
          >
            Все новости
          </Link>
        </div>

        {/* Мобильный: вертикальный список из 3 крупных карточек (фото сверху);
            от sm — горизонтальная карусель с фото слева, как в макете */}
        <div
          ref={trackRef}
          className="mt-8 flex flex-col gap-5 sm:mt-10 sm:snap-x sm:flex-row sm:overflow-x-auto sm:pb-2 max-sm:[&>*:nth-child(n+7)]:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {!loaded
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex w-full shrink-0 animate-pulse flex-col gap-4 rounded-card bg-white p-3 ring-1 ring-ink/5 sm:w-[440px] sm:flex-row"
                >
                  <div className="aspect-[5/4] w-full shrink-0 rounded-[16px] bg-gray sm:aspect-square sm:w-[44%]" />
                  <div className="flex flex-1 flex-col gap-3 py-2">
                    <div className="h-3 w-24 rounded bg-gray" />
                    <div className="mt-auto h-4 w-full rounded bg-gray" />
                    <div className="h-4 w-2/3 rounded bg-gray" />
                  </div>
                </div>
              ))
            : cards.map((item) => (
                <Link
                  key={item.id}
                  // У запасных карточек нет реального поста — ведём в список
                  href={item.id > 0 ? `/news/?post=${item.id}` : "/news/"}
                  className="group flex w-full shrink-0 flex-col gap-4 rounded-card bg-white p-3 text-left ring-1 ring-ink/5 transition-shadow hover:shadow-[0_12px_40px_-14px_rgba(26,26,31,0.25)] sm:w-[440px] sm:snap-start sm:flex-row"
                >
                  <div
                    className="aspect-[5/4] w-full shrink-0 rounded-[16px] bg-[#dfe4ee] bg-cover bg-center sm:aspect-square sm:w-[44%]"
                    style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
                    aria-hidden
                  />
                  <div className="flex flex-1 flex-col gap-2 px-2 pb-2 sm:gap-0 sm:py-2 sm:pr-2">
                    <span className="text-[14px] text-ink/40">{item.date}</span>
                    <h3 className="line-clamp-4 text-[16px] font-medium leading-snug text-ink sm:mt-auto">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
        </div>

        {/* Кнопка «Все новости» под списком — только мобильный */}
        <div className="mt-6 flex justify-end sm:hidden">
          <Link
            href="/news"
            className="rounded-2xl border border-primary/25 px-7 py-3 text-[15px] font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            Все новости
          </Link>
        </div>

        <div className="mt-6 hidden justify-end gap-7 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Назад"
            className="text-ink/30 transition-colors hover:text-ink/60"
          >
            <ArrowLeft className="size-7" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Вперёд"
            className="text-ink transition-colors hover:text-primary"
          >
            <ArrowRight className="size-7" strokeWidth={2.25} />
          </button>
        </div>
      </Container>
    </section>
  );
}
