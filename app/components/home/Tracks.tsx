import { ArrowUpRight } from "../icons/ArrowUpRight";
import { Container } from "../Container";
import { SectionHeading } from "../SectionHeading";
import { TRACKS } from "@/lib/content";
import { PRIEM_URL } from "@/lib/site";

export function TrackCard({ track }: { track: (typeof TRACKS)[number] }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-[#cfdfff] bg-white p-4 pr-6 transition hover:border-primary/40 active:scale-[0.98]">
      <img
        src={`/images/tracks/${track.icon}.webp`}
        alt=""
        className="size-16 shrink-0 object-contain"
        loading="lazy"
      />
      <span className="text-[17px] font-bold text-ink">{track.title}</span>
    </div>
  );
}

export function ApplyCard() {
  return (
    <a
      href={PRIEM_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-4 rounded-card bg-primary p-6 text-white transition hover:bg-primary-hover active:scale-[0.98]"
    >
      <span className="text-[18px] font-bold leading-snug">
        Подать документы
        <span className="block text-[14px] font-normal opacity-80">
          через кабинет абитуриента
        </span>
      </span>
      <ArrowUpRight className="size-7 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/**
 * Сетка карьерных треков c CTA «Подать документы» — как в макете:
 * на мобильном горизонтальная лента 4×N + CTA под ней,
 * от sm — сетка, CTA в последней ячейке.
 */
export function TracksGrid() {
  return (
    <>
      <div className="mt-10 sm:hidden">
        <div className="-mx-5 grid snap-x auto-cols-[270px] grid-flow-col grid-rows-4 gap-3 overflow-x-auto px-5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TRACKS.map((track) => (
            <TrackCard key={track.title} track={track} />
          ))}
        </div>
        <div className="mt-4 max-w-[290px]">
          <ApplyCard />
        </div>
      </div>

      <div className="mt-10 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {TRACKS.map((track) => (
          <TrackCard key={track.title} track={track} />
        ))}
        <div className="sm:col-span-2 lg:col-span-1">
          <ApplyCard />
        </div>
      </div>
    </>
  );
}

export function Tracks() {
  return (
    <section className="py-14 lg:py-20">
      <Container>
        <SectionHeading>Топ карьерных треков</SectionHeading>
        <TracksGrid />
      </Container>
    </section>
  );
}
