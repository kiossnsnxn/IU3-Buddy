import Link from "next/link";

/**
 * Логотип кафедры: герб МГТУ + фирменная метка «ИУ-3» с синей дугой + подпись.
 * Ассеты — /images/bauman-shield.svg и /images/iu3-arc.svg (выгружены из Figma).
 */
export function Logo({
  compact = false,
  hideShieldMobile = false,
}: {
  compact?: boolean;
  /** Скрыть герб МГТУ и разделитель на мобильном (< sm), как на макете шапки. */
  hideShieldMobile?: boolean;
}) {
  // На узких экранах (360px и меньше) метка мельче, иначе подпись рвётся на две строки
  const markCls = compact
    ? "h-[44px] w-[44px] sm:h-[48px] sm:w-[48px]"
    : "h-[48px] w-[48px] sm:h-[58px] sm:w-[58px]";
  const shieldVis = hideShieldMobile ? "hidden sm:block" : "";
  return (
    <Link href="/" className="flex items-center gap-2 group" aria-label="На главную">
      {/* Герб МГТУ им. Баумана */}
      <img
        src="/images/bauman-shield.svg"
        alt="Герб МГТУ им. Н.Э. Баумана"
        width={compact ? 44 : 56}
        height={compact ? 44 : 56}
        className={`shrink-0 ${shieldVis}`}
      />

      <span className={`h-[40px] w-px bg-light-blue/20 ${shieldVis}`} aria-hidden />

      {/* Метка ИУ-3 — точный логотип из макета (кольцо + белый «ИУ-3») */}
      <img src="/images/iu3-logo.webp" alt="ИУ-3" className={`shrink-0 ${markCls}`} />

      <span className="flex flex-col leading-tight text-paper">
        <span className="font-display text-[14px] sm:text-[17px]">Кафедра&nbsp;ИУ-3</span>
        <span className="whitespace-nowrap text-[11px] font-medium text-paper/80 sm:text-[14px]">
          МГТУ им. Н.Э. Баумана
        </span>
      </span>
    </Link>
  );
}
