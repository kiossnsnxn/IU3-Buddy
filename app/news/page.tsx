"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Container } from "../components/Container";
import { BackLink } from "../components/BackLink";
import { fetchVkNews, fetchVkPost, type VkNewsItem } from "@/lib/vk";

function useNews() {
  const [items, setItems] = useState<VkNewsItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    fetchVkNews(30)
      .then((n) => alive && (setItems(n), setLoaded(true)))
      .catch(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);
  return { items, loaded };
}

/* ── Детальный просмотр новости ── */
function NewsDetail({ id }: { id: string }) {
  const { items, loaded } = useNews();
  const [single, setSingle] = useState<VkNewsItem | null>(null);
  const [singleTried, setSingleTried] = useState(false);
  const fromList = items.find((i) => String(i.id) === id);
  const item = fromList ?? single;

  // Пост может быть старше последней выборки — тогда тянем его по id отдельно
  useEffect(() => {
    if (!loaded || fromList || singleTried) return;
    let alive = true;
    fetchVkPost(Number(id))
      .then((p) => alive && setSingle(p))
      .catch(() => {})
      .finally(() => alive && setSingleTried(true));
    return () => {
      alive = false;
    };
  }, [loaded, fromList, singleTried, id]);

  const busy = !loaded || (!item && !singleTried);

  return (
    <div className="py-10 lg:py-14">
      <Container>
        <BackLink href="/news" />

        {busy ? (
          <div className="mt-8 max-w-[760px] animate-pulse space-y-4">
            <div className="h-4 w-28 rounded bg-gray" />
            <div className="h-7 w-3/4 rounded bg-gray" />
            <div className="h-64 w-full rounded-card bg-paper" />
          </div>
        ) : item ? (
          <article className="mt-8 max-w-[760px]">
            <span className="text-[15px] text-primary">{item.date}</span>
            <h1 className="font-display mt-3 text-[26px] leading-tight text-ink lg:text-[34px]">
              {item.title}
            </h1>
            {item.text && (
              <p className="mt-5 whitespace-pre-line text-[17px] leading-relaxed text-ink/85">
                {item.text}
              </p>
            )}
            {item.images.length > 0 && (
              <div className="mt-7 flex flex-col gap-4">
                {item.images.map((src, i) => (
                  <img key={i} src={src} alt="" loading="lazy" className="w-full rounded-card" />
                ))}
              </div>
            )}
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex text-[14px] text-ink/45 underline-offset-2 hover:text-primary hover:underline"
            >
              Открыть оригинал в VK
            </a>
          </article>
        ) : (
          <div className="mt-8">
            <p className="text-[17px] text-ink/60">Новость не найдена или ещё загружается.</p>
            <Link href="/news" className="mt-4 inline-flex text-primary hover:underline">
              ← К списку новостей
            </Link>
          </div>
        )}
      </Container>
    </div>
  );
}

/* ── Список всех новостей ── */
function NewsList() {
  const { items, loaded } = useNews();

  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>
        <BackLink label="назад" href="/" />
        <h1 className="font-display mt-8 text-[30px] leading-tight sm:text-[40px] lg:text-[48px]">
          Новости кафедры
        </h1>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {!loaded
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse overflow-hidden rounded-card bg-paper">
                  <div className="aspect-[16/10] bg-[#e7e9ee]" />
                  <div className="space-y-3 p-6">
                    <div className="h-3 w-24 rounded bg-[#e7e9ee]" />
                    <div className="h-4 w-full rounded bg-[#e7e9ee]" />
                  </div>
                </div>
              ))
            : items.map((item) => (
                <Link
                  key={item.id}
                  href={`/news?post=${item.id}`}
                  className="group flex flex-col overflow-hidden rounded-card bg-paper transition-shadow hover:shadow-[0_12px_40px_-14px_rgba(26,26,31,0.25)]"
                >
                  <div
                    className="aspect-[16/10] bg-[#dfe4ee] bg-cover bg-center"
                    style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
                    aria-hidden
                  />
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <span className="text-[14px] text-primary">{item.date}</span>
                    <h2 className="text-[17px] font-medium leading-snug text-ink">{item.title}</h2>
                  </div>
                </Link>
              ))}
        </div>
      </Container>
    </div>
  );
}

function NewsRouter() {
  const post = useSearchParams().get("post");
  return post ? <NewsDetail id={post} /> : <NewsList />;
}

export default function NewsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20">
          <Container>
            <p className="text-ink/50">Загрузка новостей…</p>
          </Container>
        </div>
      }
    >
      <NewsRouter />
    </Suspense>
  );
}
