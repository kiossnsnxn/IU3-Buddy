import type { Metadata } from "next";
import { Container } from "../components/Container";
import { News } from "../components/home/News";
import { VideoCard } from "./VideoCard";

export const metadata: Metadata = {
  title: "СМИ о нас",
  description:
    "Главные публикации, интервью и репортажи о кафедре ИУ-3 МГТУ им. Н.Э. Баумана в СМИ: Телеканал Звезда, Первый канал, Москва 24.",
};

type MediaItem = {
  img: string;
  /** Файл ролика в /public/media */
  video: string;
  date: string;
  source: string;
};

// Ролики и подписи взяты со страницы «СМИ о нас» сайта кафедры iu3.bmstu.ru
const MEDIA: MediaItem[] = [
  { img: "1", video: "zvezda-2025", date: "9 октября 2025", source: "Телеканал Звезда" },
  { img: "2", video: "zvezda-2024", date: "29 января 2024", source: "Телеканал Звезда" },
  { img: "3", video: "pervy-2023", date: "6 сентября 2023", source: "Первый канал" },
  { img: "4", video: "moskva24-2022", date: "9 ноября 2022", source: "Москва 24" },
];

export default function MediaPage() {
  return (
    <div className="bg-gray py-10 lg:py-14">
      <Container>

        <h1 className="font-display mt-8 text-[30px] leading-tight sm:text-[40px] lg:text-[44px]">
          СМИ о нас
        </h1>
        <p className="mt-5 max-w-[460px] text-[17px] leading-snug text-ink/60">
          Главные публикации, интервью и репортажи о жизни кафедры
        </p>

        {/* Сетка публикаций */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {MEDIA.map((m) => (
            <VideoCard
              key={`${m.source}-${m.date}`}
              video={`/media/${m.video}.mp4`}
              poster={`/images/media/${m.img}.webp`}
              date={m.date}
              source={m.source}
            />
          ))}
        </div>
      </Container>

      {/* Последние события — живые новости из VK */}
      <News />
    </div>
  );
}
