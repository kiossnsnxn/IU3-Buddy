"use client";

import { useState, type ComponentType } from "react";
import {
  Atom,
  Briefcase,
  Brain,
  Code,
  Cpu,
  Drama,
  GraduationCap,
  HeartPulse,
  Landmark,
  Lightbulb,
  MicVocal,
  PartyPopper,
  Rocket,
  Sigma,
  Sparkles,
  Trophy,
  Users,
  Volleyball,
} from "lucide-react";
import type { IU3Event } from "@/lib/events/model";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

/* Палитры и иконки — как EventCoverTheme в приложении (EventCover.swift) */
const PALETTES: [string, string][] = [
  ["#2f68f2", "#6b4fef"],
  ["#1f91e5", "#26c6c6"],
  ["#5f48e3", "#d354c9"],
  ["#f66d57", "#faa94a"],
  ["#28a87e", "#89ce57"],
  ["#1c2e6b", "#2f68f2"],
];

/** Иконка по смыслу: сперва по словам в названии, потом по рубрике. */
const RULES: [string[], Icon][] = [
  [["ai journey", "искусствен", "нейросет", "машинн", " ии ", " ai "], Brain],
  [["хакатон", "программир", "it-", "ит-", "кибер", "информацион"], Code],
  [["олимпиад", "диктант", "математ"], Sigma],
  [["конференц", "форум", "конгресс", "симпозиум", "семинар"], Users],
  [["космо", "ракет", "космич"], Rocket],
  [["волейбол", "футбол", "баскетбол", "турнир", "спорт", "кубок", "забег"], Volleyball],
  [["кастинг", "концерт", "сцен", "балет", "танц", "фестивал", "шоу"], MicVocal],
  [["выставк", "музей", "экскурс"], Landmark],
  [["карьер", "ваканс", "стажир", "работодат"], Briefcase],
  [["конкурс", "премия", "студент года"], Trophy],
  [["микроскоп", "материал", "лаборатор", "наук"], Atom],
  [["донор", "вакцин", "здоров"], HeartPulse],
  [["абитуриент", "поступ", "егэ", "целев", "открытых двер", "обучени", "образован"], GraduationCap],
  [["лекци", "мастер-класс", "интенсив", "курс", "школ"], Lightbulb],
];

const BY_CATEGORY: Record<IU3Event["category"], Icon> = {
  Академическое: Atom,
  Культурное: Drama,
  Спортивное: Volleyball,
  Карьера: Briefcase,
  Технологии: Cpu,
  Развлечения: PartyPopper,
  Социальное: Sparkles,
};

/** FNV-1a 64 по байтам UTF-8 — как в приложении, чтобы цвет заглушки был стабильным. */
function paletteIndex(key: string): number {
  let hash = BigInt("0xcbf29ce484222325");
  const prime = BigInt("0x100000001b3");
  const mask = (BigInt(1) << BigInt(64)) - BigInt(1);
  for (const byte of new TextEncoder().encode(key)) {
    hash = ((hash ^ BigInt(byte)) * prime) & mask;
  }
  return Number(hash % BigInt(PALETTES.length));
}

function pickIcon(e: IU3Event): Icon {
  const title = e.title.toLowerCase();
  return RULES.find(([keys]) => keys.some((k) => title.includes(k)))?.[1] ?? BY_CATEGORY[e.category];
}

/** Заглушка без фото: градиент, точечная сетка и иконка по смыслу события. */
export function EventCoverArt({ event, className = "" }: { event: IU3Event; className?: string }) {
  const [from, to] = PALETTES[paletteIndex(event.slug ?? event.title)];
  const IconCmp = pickIcon(event);
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundImage: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1.2px)",
          backgroundSize: "14px 14px",
        }}
      />
      <div className="absolute -left-10 -top-12 size-48 rounded-full bg-white/20 blur-3xl" />
      <IconCmp
        className="absolute bottom-[12%] right-[10%] h-1/2 w-auto -rotate-[10deg] text-white/90 drop-shadow-[0_6px_12px_rgba(0,0,0,0.12)]"
        strokeWidth={1.75}
      />
    </div>
  );
}

/**
 * Обложка события. Если пропорции фото сильно расходятся с рамкой
 * (афиша-вертикаль в широкой карточке), фото вписывается целиком
 * поверх размытой копии — как SmartCoverImage в приложении.
 */
export function EventCover({
  event,
  src,
  className = "",
}: {
  event: IU3Event;
  /** Другая картинка (например, крупная из карточки bmstu.ru). */
  src?: string | null;
  className?: string;
}) {
  const url = src ?? event.imageURL;
  const [failed, setFailed] = useState<string | null>(null);
  const [fit, setFit] = useState<{ url: string; contain: boolean } | null>(null);

  if (!url || failed === url) return <EventCoverArt event={event} className={className} />;
  const contain = fit?.url === url && fit.contain;

  return (
    <div className={`relative overflow-hidden bg-[#dfe4ee] ${className}`}>
      {contain && (
        <img src={url} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-xl brightness-[0.82]" />
      )}
      <img
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(url)}
        onLoad={(ev) => {
          const img = ev.currentTarget;
          const box = img.parentElement?.getBoundingClientRect();
          if (!box || !img.naturalWidth || !img.naturalHeight) return;
          const frame = box.width / Math.max(box.height, 1);
          const ratio = img.naturalWidth / img.naturalHeight;
          const mismatch = Math.max(frame, ratio) / Math.max(Math.min(frame, ratio), 0.01);
          setFit({ url, contain: mismatch >= 1.55 });
        }}
        className={`relative size-full ${contain ? "object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.25)]" : "object-cover"}`}
      />
    </div>
  );
}
