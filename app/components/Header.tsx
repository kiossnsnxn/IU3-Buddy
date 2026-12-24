"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, User, MessageCircle, X, Home, GraduationCap, Building2, Cpu, Feather, CalendarDays, ClipboardList, Newspaper, BrainCircuit, Phone, type LucideIcon } from "lucide-react";
import { ArrowUpRight } from "./icons/ArrowUpRight";
import { NAV, type NavItem } from "@/lib/site";
import { Container } from "./Container";
import { Logo } from "./Logo";

const MENU_ICONS: Record<string, LucideIcon> = {
  buddy: MessageCircle,
  home: Home,
  applicant: GraduationCap,
  faculty: Building2,
  events: CalendarDays,
  labs: Cpu,
  history: Feather,
  plans: ClipboardList,
  media: Newspaper,
  quest: BrainCircuit,
  contacts: Phone,
};

/** Одна карточка меню: фон-ссылка на раздел + вложенные подпункты-ссылки. */
function MenuCard({ item, pathname }: { item: NavItem; pathname: string }) {
  const Icon = item.icon ? MENU_ICONS[item.icon] : null;
  const active =
    item.href === "/"
      ? pathname === "/"
      : item.href.startsWith("/") && pathname.startsWith(item.href);

  return (
    <div
      className={`group relative rounded-[24px] p-4 transition-colors lg:p-5 ${
        active ? "bg-[#44444c]" : "bg-[#3a3a41]"
      } hover:bg-[#44444c]`}
    >
      {/* Фон-ссылка на основной раздел (клик по всей карточке) */}
      <Link href={item.href} aria-label={item.label} className="absolute inset-0 z-0 rounded-[24px]" />
      <div className="pointer-events-none relative z-10 flex gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#2c2c33]">
          {Icon ? <Icon className="size-5 text-paper" strokeWidth={1.8} /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <span className="pt-2 text-[18px] font-bold leading-tight text-paper lg:text-[19px]">
              {item.label}
            </span>
            <ArrowUpRight
              className="size-6 shrink-0 text-paper transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
          {item.children && (
            <div className="pointer-events-auto mt-2.5 flex flex-col items-start gap-2">
              {item.children.map((c) => {
                const cActive = c.href.length > 1 && pathname === c.href;
                return (
                  <Link
                    key={c.label}
                    href={c.href}
                    className={`rounded-md text-[15px] leading-snug transition-colors ${
                      cActive
                        ? "bg-primary px-2 py-1 font-medium text-white"
                        : "text-paper/55 hover:text-paper"
                    }`}
                  >
                    {c.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Закрываем меню при смене маршрута
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Блокируем прокрутку страницы, когда меню открыто
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-ink text-paper">
      <Container className="flex h-[72px] items-center justify-between max-[360px]:px-2 lg:h-[117px]">
        <Logo hideShieldMobile />

        <div className="flex items-center gap-3 max-[360px]:gap-1 lg:gap-5">
          <Link
            href="/buddy"
            aria-label="IU3 Buddy"
            aria-current={pathname.startsWith("/buddy") ? "page" : undefined}
            className="hidden h-[52px] items-center gap-2 rounded-full bg-white/10 px-5 text-[16px] font-bold transition hover:bg-white/20 sm:flex lg:h-[60px] lg:px-6"
          >
            <MessageCircle className="size-5" /> IU3 Buddy
          </Link>
          <Link
            href="/lk"
            aria-label="Личный кабинет"
            className="flex size-[52px] max-[360px]:size-11 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover lg:size-[60px]"
          >
            <User className="size-5" strokeWidth={2} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={open}
            className="flex size-[52px] max-[360px]:size-11 items-center justify-center rounded-full border border-white/70 text-paper transition-colors hover:bg-white/10 lg:size-[60px]"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      {/* Затемнение страницы под меню */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 top-[117px] z-30 hidden bg-black/40 transition-opacity duration-300 lg:block ${
          open ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
        aria-hidden
      />

      {/* Мобильное меню — полноэкранное, со своей шапкой и крестиком (как в макете) */}
      <div
        // visibility:hidden наследуется и снимает hit-тест со всей панели,
        // включая вложенные ссылки с pointer-events-auto
        className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#131317] transition-all duration-300 lg:hidden ${
          open
            ? "visible pointer-events-auto translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <Container className="flex h-[72px] items-center justify-between">
          <Logo hideShieldMobile />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Закрыть меню"
            className="flex size-[44px] items-center justify-center rounded-full bg-[#3a3a41] text-paper transition-colors hover:bg-[#44444c]"
          >
            <X className="size-5" />
          </button>
        </Container>
        <nav className="px-4 pb-8 pt-1">
          <div className="flex flex-col gap-3">
            {NAV.map((item) => (
              <MenuCard key={item.label} item={item} pathname={pathname} />
            ))}
          </div>
        </nav>
      </div>

      {/* Десктоп: выпадающая панель на две колонки */}
      <div
        className={`absolute left-1/2 top-full z-40 hidden max-h-[calc(100dvh-117px)] w-full max-w-[900px] -translate-x-1/2 overflow-y-auto overscroll-contain px-4 pb-4 transition-all duration-300 lg:block ${
          open
            ? "visible pointer-events-auto translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <nav className="mt-1 rounded-[28px] bg-[#2c2c33] p-3 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)]">
          <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
            <div className="flex flex-col gap-3">
              {NAV.slice(0, 5).map((item) => (
                <MenuCard key={item.label} item={item} pathname={pathname} />
              ))}
            </div>
            <div className="flex flex-col gap-3">
              {NAV.slice(5).map((item) => (
                <MenuCard key={item.label} item={item} pathname={pathname} />
              ))}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
