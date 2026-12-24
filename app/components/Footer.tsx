import Link from "next/link";
import { SITE } from "@/lib/site";
import { Container } from "./Container";
import { Logo } from "./Logo";

// Нижняя навигация футера (как в макете)
const FOOTER_NAV = [
  { label: "Главная", href: "/" },
  { label: "Поступающим", href: "/directions" },
  { label: "Студентам", href: "/faculty" },
  { label: "Учебные планы", href: "/bachelor" },
  { label: "Преподаватели", href: "/faculty" },
  { label: "СМИ о нас", href: "/media" },
  { label: "История", href: "/history" },
  { label: "События", href: "/afisha" },
  { label: "Проекты", href: "/projects" },
  { label: "Лаборатории", href: "/labs" },
  { label: "Контакты", href: "/contacts" },
];

function InfoCard({
  label,
  value,
  href,
  className = "",
}: {
  label: string;
  value: string;
  href?: string;
  className?: string;
}) {
  const inner = (
    <>
      <span className="text-[16px] leading-[1.2] text-muted">{label}</span>
      <span className="font-display mt-2 text-[17px] leading-[1.3] text-paper">{value}</span>
    </>
  );
  const cls = `flex flex-col justify-center rounded-card bg-[#38383d] p-6 transition-colors hover:bg-[#26262d] ${className}`;
  return href ? (
    <a href={href} className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function Footer() {
  return (
    <footer id="contacts" className="mt-auto scroll-mt-28 bg-ink text-paper">
      <Container className="py-14 lg:py-20">
        <h2 className="font-display text-[28px] lg:text-[34px]">Мы здесь</h2>

        <div className="mt-6 grid gap-5 lg:mt-7 lg:grid-cols-2">
          {/* Логотип + почтовый адрес */}
          <div className="flex flex-col justify-between gap-10 rounded-card bg-[#38383d] p-7">
            <Logo hideShieldMobile />
            <div>
              <span className="text-[16px] leading-[1.2] text-muted">Почтовый адрес</span>
              <p className="font-display mt-2 max-w-[420px] text-[17px] leading-[1.3] text-paper">
                {SITE.address}
              </p>
            </div>
          </div>

          {/* Контакты 2×2 */}
          <div className="grid gap-5 sm:grid-cols-2">
            {/* На мобильном порядок как в макете: Телефон, Факс, E-mail, VK */}
            <InfoCard label="Телефон" value={SITE.phone} href={SITE.phoneHref} className="max-sm:order-1" />
            <InfoCard label="Email" value={SITE.email} href={SITE.emailHref} className="max-sm:order-3" />
            <InfoCard label="Факс" value={SITE.fax} className="max-sm:order-2" />
            <a
              href={SITE.socials.vk}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-card bg-[#38383d] p-6 transition-colors hover:bg-[#26262d] max-sm:order-4"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-white font-display text-[15px] text-ink">
                VK
              </span>
              <span className="font-display text-[17px] leading-[1.3] text-paper">ИУ-3 в VK</span>
            </a>
          </div>
        </div>

        {/* Нижняя навигация — в скруглённой карточке по центру */}
        <nav className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 rounded-card bg-[#38383d] px-6 py-7 text-[16px] leading-[1.2] text-paper/85 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-6 sm:gap-y-3 sm:py-6">
          {FOOTER_NAV.map((item) => (
            <Link key={item.label} href={item.href} className="hover:text-paper">
              {item.label}
            </Link>
          ))}
        </nav>

        <p className="mt-6 text-center text-[13px] text-paper/45">
          © {new Date().getFullYear()} Кафедра ИУ-3 «Информационные системы
          и телекоммуникации», {SITE.university}
        </p>
      </Container>
    </footer>
  );
}
