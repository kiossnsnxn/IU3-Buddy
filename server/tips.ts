import { BUDDY_GROUPS as GROUPS } from "../lib/selectedGroup";
import { moscow, STEPS } from "../lib/buddy/day";
import { suggestion, stageOf, PHASES, DEMO } from "../lib/buddy/mentor";
import { gigaChat } from "./gigachat";

export function parseTip(data: unknown) {
  if (!data || typeof data !== "object") return null;
  const { group, done, demo } = data as { group: string; done: string[]; demo?: boolean };
  if (
    !GROUPS.includes(group) ||
    !Array.isArray(done) ||
    done.length > STEPS.length ||
    done.some((id) => !STEPS.some((s) => s.id === id)) ||
    (demo !== undefined && typeof demo !== "boolean")
  )
    return null;
  return { group, done: [...new Set(done)], demo: demo === true };
}
export async function rankTip(
  input: NonNullable<ReturnType<typeof parseTip>>,
  cfg: { provider: string; model: string; key?: string },
  generate = gigaChat,
) {
  const clock = input.demo ? DEMO : moscow();
  const tip = suggestion(input.group, clock, input.done);
  if (!tip) return { index: 0 };
  const base = { day: tip.day, id: tip.id, index: 0 };
  // Только GigaChat. Автоматически расходовать квоту другого провайдера нельзя.
  if (cfg.provider !== "gigachat" || !cfg.key) return base;
  try {
    const messages = [
      {
        role: "system",
        content:
          "Ты наставник первокурсника. Выбери один наиболее полезный совет для занятия с учётом этапа адаптации. Верни только порядковый номер без слов.",
      },
      {
        role: "user",
        content: [
          "Этап: " + PHASES[stageOf(input.done)],
          "Следующее действие: " + STEPS.find((s) => s.id === tip.id)?.title,
          "Занятие: " + tip.subject.split(" · ")[0],
          tip.day === clock.today ? "Занятие сегодня" : "Занятие впереди",
          ...tip.choices.map((s, i) => String(i + 1) + ". " + s),
        ].join("\n"),
      },
    ];
    const r = await generate(cfg.key, cfg.model, messages, true);
    if (!r.ok) return base;
    const content = (await r.json())?.choices?.[0]?.message?.content;
    const match = typeof content === "string" && content.trim().match(/^([1-9])[.)]?$/);
    if (match && +match[1] <= tip.choices.length) return { ...base, index: +match[1] - 1, ai: true };
  } catch {
    /* При недоступности API остаётся подсказка из расписания. */
  }
  return base;
}
