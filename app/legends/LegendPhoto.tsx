import type { Legend } from "@/lib/legends";

/**
 * Портрет внутри золотого «медальона» карточки: вырезанное фото,
 * кадрированное по `fit`. Если фото нет — инициалы на золотом фоне.
 */
export function LegendPhoto({ legend }: { legend: Legend }) {
  if (!legend.photo || !legend.fit) {
    const initials = legend.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? "")
      .join("");
    return (
      <span
        className="font-display absolute inset-0 flex items-center justify-center pt-[8%] text-[40px] text-white/70 sm:text-[56px]"
        aria-hidden
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={legend.photo}
      alt={legend.name}
      loading="lazy"
      className="absolute max-w-none"
      style={{
        top: legend.fit.top,
        left: legend.fit.left,
        width: legend.fit.width,
        height: legend.fit.height,
      }}
    />
  );
}
