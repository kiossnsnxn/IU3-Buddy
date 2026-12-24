"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { alumniMail } from "./links";

const field =
  "w-full rounded-[10px] border border-primary bg-white px-3.5 py-3 text-[16px] text-ink outline-none placeholder:text-ink/35 focus:ring-2 focus:ring-primary/25";
const label = "text-[15px] font-bold text-ink";

/**
 * Рекомендация на Доску почёта — как в приложении: письмо уходит на кафедру
 * из почты пользователя, без своего сервера.
 */
export function RecommendForm() {
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [achievements, setAchievements] = useState("");

  const canSubmit = name.trim().length > 0;

  function send() {
    const line = (l: string, v: string) => `${l}: ${v.trim() || "не указано"}`;
    const body = [
      line("ФИО выпускника", name),
      line("Год выпуска", year),
      line("Телефон", phone),
      line("Email", email),
      "",
      "Достижения:",
      achievements.trim() || "не указаны",
      "",
      "Отправлено с сайта кафедры ИУ3.",
    ].join("\n");
    window.location.href = alumniMail(`Рекомендация на доску почёта: ${name.trim()}`, body);
  }

  return (
    <div id="recommend" className="scroll-mt-24 overflow-hidden rounded-card bg-paper lg:col-span-2">
      <div className="relative bg-primary px-6 py-7 text-white lg:px-8 lg:py-9">
        <Trophy
          className="absolute -right-4 top-1/2 size-36 -translate-y-1/2 text-white/15 lg:right-8"
          aria-hidden
        />
        <h3 className="font-display relative max-w-[560px] text-[22px] leading-tight lg:text-[28px]">
          Помогите нам пополнить доску почёта!
        </h3>
        <p className="relative mt-2 max-w-[520px] text-[15px] leading-relaxed text-white/75">
          Порекомендуйте выпускника, чьи академические или карьерные успехи вдохновляют кафедру
        </p>
      </div>

      <form
        className="grid gap-5 p-6 lg:grid-cols-2 lg:gap-x-8 lg:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) send();
        }}
      >
        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className={label}>ФИО выпускника</span>
            <input
              className={field}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Фамилия Имя Отчество"
              autoComplete="off"
              required
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={label}>Год выпуска</span>
            <input
              className={field}
              value={year}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="Например, 2015"
              inputMode="numeric"
            />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className={label}>Телефон</span>
              <input
                className={field}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Не указан"
                type="tel"
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className={label}>Email</span>
              <input
                className={field}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Не указан"
                type="email"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <label className="flex flex-1 flex-col gap-2">
            <span className={label}>Достижения</span>
            <textarea
              className={`${field} min-h-[140px] flex-1 resize-y`}
              value={achievements}
              onChange={(e) => setAchievements(e.target.value)}
              placeholder="Основал успешный EdTech стартап, привлекший инвестиции. Регулярно выступает на конференциях кафедры с лекциями о технологиях машинного обучения…"
            />
          </label>
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-[16px] bg-primary px-4 py-4 text-[16px] font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            Отправить рекомендацию
          </button>
          <p className="text-center text-[13px] leading-snug text-ink/45">
            Рекомендация уйдёт письмом на кафедру из вашей почты. Фото выпускника можно приложить к письму. Указывайте контакты выпускника, только если он согласен их передать.
          </p>
        </div>
      </form>
    </div>
  );
}
