import Link from "next/link";

/**
 * Кнопка «назад» — скруглённая «пилюля» с текстом, как в макете (без стрелки).
 *
 * Размеры сняты с Figma (Button 2687:14337 / 2687:14344 — светлая,
 * 2739:14934 / 2739:15211 — на тёмном герое):
 *   mobile  — 89×34, радиус 12, текст 14px, паддинги 16/10;
 *   desktop — 97×63, радиус 18, текст 16px, паддинги 16 по горизонтали.
 * Цвет текста — dark gray #aaa5b0. На светлом фоне кнопка — сплошная плашка
 * #fcfcfc без обводки, на тёмном — заливка light_blue с прозрачностью 26%.
 */
export function BackLink({
  label = "назад",
  href = "/",
  dark = false,
}: {
  label?: string;
  href?: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`font-display inline-flex h-[34px] items-center justify-center rounded-[12px] px-4 text-[14px] leading-none text-muted transition-colors lg:h-[63px] lg:rounded-[18px] lg:text-[16px] ${
        dark
          ? "bg-[rgba(0,136,255,0.26)] hover:bg-[rgba(0,136,255,0.38)]"
          : "bg-paper hover:bg-white"
      }`}
    >
      {label}
    </Link>
  );
}
