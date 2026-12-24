/**
 * Аватар преподавателя: инициалы на фирменном фоне, поверх которых ложится
 * фото (если файл /images/faculty/<slug>.webp существует). Если фото нет —
 * остаются аккуратные инициалы. Без JS, работает в статике.
 */
export function Avatar({
  slug,
  name,
  className = "",
  rounded = "rounded-[16px]",
}: {
  slug: string;
  name: string;
  className?: string;
  rounded?: string;
}) {
  const initials = name
    .replace(/[«»".]/g, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-[#2f57c4] to-[#1d3a8a] ${rounded} ${className}`}
    >
      <span className="font-display absolute inset-0 flex items-center justify-center text-[clamp(28px,8vw,52px)] text-white/90">
        {initials}
      </span>
      <span
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(/images/faculty/${slug}.webp)` }}
        aria-hidden
      />
    </div>
  );
}
