"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Plus,
  Lightbulb,
  LightbulbOff,
  RotateCcw,
  Sparkles,
  ArrowRight,
  UsersRound,
  X,
} from "lucide-react";
import { Container } from "../components/Container";
import { TYPE_LABEL, WEEK_LABEL, weekKindOf, groupCourse, groupLevel } from "@/lib/schedule";
import {
  FIRST,
  LAST,
  STEPS,
  dayDate,
  findNext,
  inTerm,
  moscow,
  nextDay,
  schedule,
  scheduleURL,
  toMin,
  type Reply,
  type Exchange,
} from "@/lib/buddy/day";
import { DEFAULT_GROUP, initialGroup, rememberGroup, BUDDY_GROUPS as GROUPS } from "@/lib/selectedGroup";
import { Mascot } from "../components/Mascot";
import {
  DEMO,
  INTRO_DONE,
  PHASES,
  stageOf,
  suggestion,
  type Suggestion,
  type StepId,
} from "@/lib/buddy/mentor";
import css from "./buddy.module.css";

const progressKey = (g: string) => "iu3.buddy.steps." + g;
const tabs = ["Чат", "Расписание", "Первые шаги"];
const sections = [...new Set(GROUPS.map((g) => groupLevel(g) + ", " + groupCourse(g) + " курс"))];
const choices = sections.map((title) => ({
  title,
  groups: GROUPS.filter((g) => groupLevel(g) + ", " + groupCourse(g) + " курс" === title),
}));
const chips = [
  { label: "Следующая пара", ask: "Какая у меня следующая пара?", Icon: CalendarDays },
  { label: "Где кафедра?", ask: "Как найти кафедру ИУ-3?", Icon: MapPin },
  { label: "Что такое РК?", ask: "Что такое РК?", Icon: BookOpen },
];
const timeShort = (min: number) =>
  min < 60 ? min + " мин" : Math.floor(min / 60) + " ч" + (min % 60 ? " " + (min % 60) + " мин" : "");
const dayLabel = (s: string) => dayDate(s).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
function readSteps(group: string): string[] {
  try {
    const values = JSON.parse(localStorage.getItem(progressKey(group)) || "[]");
    if (Array.isArray(values))
      return STEPS.filter((step) => values.includes(step.id)).map((step) => step.id);
  } catch {}
  return [];
}

function Timeline({
  group,
  date,
  choose,
  clock,
}: {
  group: string;
  date: string;
  choose: (day: string) => void;
  clock: ReturnType<typeof moscow>;
}) {
  const { today, time } = clock;
  const lessons = schedule(group, date);
  const active = date === today;
  const next = active ? findNext(group, date, time) : undefined;
  const now = active ? lessons.find((l) => l.from <= time && time < l.to) : null;
  const alternate = active ? next : findNext(group, date, "23:59");
  const day = dayDate(date);
  const dayName = active
    ? "Сегодня"
    : date === nextDay(today)
      ? "Завтра"
      : day.toLocaleDateString("ru-RU", { weekday: "short" });
  const status = now
    ? "Сейчас"
    : next?.date === date
      ? "Через " + timeShort(toMin(next.lesson.from) - toMin(time))
      : null;
  const other = active && !now && next && next.date !== date;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = ref.current;
    const row = list?.querySelector<HTMLElement>('[data-current="true"]');
    if (list)
      list.scrollTop = row ? Math.max(0, row.offsetTop - list.clientHeight + row.offsetHeight + 3) : 0;
  }, [group, date, now?.from, next?.lesson.from]);
  return (
    <section className={css.schedule} aria-label="Расписание">
      <div className={css.dateRow}>
        <div className={css.dates}>
          <label className={css.day}>
            <CalendarDays size={19} />
            {dayName}, {dayLabel(date)}
            <input
              title="Выбрать день"
              aria-label="Дата расписания"
              type="date"
              min={FIRST}
              max={LAST}
              value={date}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker();
                } catch {}
              }}
              onChange={(e) => {
                if (inTerm(e.target.value)) choose(e.target.value);
              }}
            />
          </label>
          <div className={css.week}>{WEEK_LABEL[weekKindOf(day)]} · МСК</div>
        </div>
        <div className={css.dateButtons}>
          <button
            aria-label="Предыдущий день"
            disabled={date <= FIRST}
            onClick={() => choose(nextDay(date, -1))}
          >
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Следующий день" disabled={date >= LAST} onClick={() => choose(nextDay(date))}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className={css.timeline} ref={ref} aria-live="polite">
        {lessons.map((l, i) => {
          const selected = active && (now ? l === now : next?.date === date && next.lesson.from === l.from);
          return (
            <div className={css.lesson} key={i} data-current={selected} data-past={active && l.to <= time}>
              <div className={css.times}>
                {l.from}
                <small>{l.to}</small>
              </div>
              <div className={css.subject}>
                <b>{l.title}</b>
                <small>
                  {[TYPE_LABEL[l.type], l.room || "Место не указано", l.teacher, ...(l.details ?? [])]
                    .filter(Boolean)
                    .join(" · ")}
                </small>
              </div>
              {selected && status && <span className={css.live}>{status}</span>}
            </div>
          );
        })}
        {!lessons.length && (
          <div className={css.noClasses}>
            <strong>В расписании нет пар</strong>
            {alternate && (
              <button onClick={() => choose(alternate.date)}>
                Ближайшая · {dayLabel(alternate.date)}, {alternate.lesson.from} <ArrowUpRight size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className={css.scheduleFooter}>
        {other && lessons.length > 0 ? (
          <button onClick={() => choose(next.date)}>
            Дальше · {dayLabel(next.date)}, {next.lesson.from} <ArrowUpRight size={15} />
          </button>
        ) : !active && inTerm(today) ? (
          <button onClick={() => choose(today)}>К сегодняшнему дню</button>
        ) : (
          <span>ЛКС · 11.09.2026{lessons.some((l) => l.isLab) ? " + стенд" : ""}</span>
        )}
        <a
          onClick={() => choose(date)}
          href={scheduleURL(group, date)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Расписание <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}

function Checklist({
  done,
  phase,
  select,
  mark,
  open,
  busy,
  warning,
}: {
  done: string[];
  phase: number;
  select: (n: number) => void;
  mark: (id: StepId, value: boolean) => void;
  open: (id: StepId) => void;
  busy: boolean;
  warning: boolean;
}) {
  return (
    <section className={css.checklist} aria-label="Чек-лист адаптации">
      <div className={css.checkTitle}>
        <h2>Первые шаги</h2>
        <span aria-live="polite">
          {done.length === STEPS.length ? "Готово!" : done.length + " из " + STEPS.length}
        </span>
      </div>
      <div className={css.track}>
        <div style={{ width: (done.length / STEPS.length) * 100 + "%" }} />
      </div>
      <div className={css.phases} role="group" aria-label="Этап адаптации">
        {PHASES.map((label, i) => (
          <button key={label} aria-pressed={phase === i} onClick={() => select(i)}>
            {STEPS.slice(i * 2, i * 2 + 2).every((s) => done.includes(s.id)) && (
              <Check size={14} strokeWidth={2.5} />
            )}
            {label}
          </button>
        ))}
      </div>
      {STEPS.slice(phase * 2, phase * 2 + 2).map((s) => {
        const complete = done.includes(s.id);
        const text = (
          <>
            {s.title}
            {"href" in s ? (
              <ArrowUpRight size={17} />
            ) : s.id === "schedule" ? (
              <CalendarDays size={17} />
            ) : (
              <MessageCircle size={17} />
            )}
          </>
        );
        return (
          <div className={css.step} key={s.id} data-done={complete}>
            <label>
              <input
                type="checkbox"
                aria-label={s.title}
                checked={complete}
                onChange={() => mark(s.id, !complete)}
              />
              <span>
                <Check size={14} strokeWidth={3} />
              </span>
            </label>
            {"href" in s ? (
              <a
                className={css.task}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => mark(s.id, true)}
              >
                {text}
              </a>
            ) : (
              <button className={css.task} disabled={busy} onClick={() => open(s.id)}>
                {text}
              </button>
            )}
          </div>
        );
      })}
      {warning && <small>Отметки сохранятся до перезагрузки страницы.</small>}
    </section>
  );
}

type Rank = { id: StepId; day: string; index: number; ai?: boolean };
type Daily = { today: string; id?: StepId; day?: string; hidden?: boolean; rank?: Rank };
const dailyKey = (group: string) => "iu3.buddy.coach.1." + group;
const hiddenKey = "iu3.buddy.coach.off";
function loadDay(group: string, today: string): Daily {
  try {
    const saved = JSON.parse(localStorage.getItem(dailyKey(group)) || "null");
    if (saved?.today === today) return saved;
  } catch {}
  return { today };
}
function dailyTipText(tip: Suggestion, rank?: Rank) {
  return tip.choices[rank?.index ?? 0] ?? tip.choices[0];
}

export default function Buddy() {
  const [group, setGroup] = useState(DEFAULT_GROUP);
  const [clock, setClock] = useState({ today: "", time: "" });
  const [picked, setPicked] = useState("");
  const [tab, setTab] = useState(0);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState("База ИУ-3");
  const [messages, setMessages] = useState<Exchange[]>([]);
  const [waiting, setWaiting] = useState("");
  const [error, setError] = useState("");
  const [stored, setStored] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const current = useRef<AbortController | null>(null);
  const [demo, setDemo] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [phase, setPhase] = useState(0);
  const [warning, setWarning] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [daily, setDaily] = useState<Daily>({ today: "" });
  const [session, setSession] = useState(0);
  const progressRef = useRef<string[]>([]);
  const attempted = useRef(new Set<string>());
  const demoProgress = useRef(new Map<string, string[]>());
  const demoDays = useRef(new Map<string, Daily>());
  const date = picked || (inTerm(clock.today) ? clock.today : FIRST);
  const inView = !!messages.length || !!waiting;
  const dayTip =
    clock.today && !disabled && !daily.hidden && !inView && daily.today === clock.today
      ? suggestion(group, clock, done)
      : undefined;
  const tip =
    dayTip &&
    (!picked || picked === clock.today || picked === dayTip.day) &&
    (!daily.id || (daily.id === dayTip.id && daily.day === dayTip.day))
      ? dayTip
      : undefined;

  function restore(g: string, sim: boolean, today: string) {
    const list = sim
      ? (demoProgress.current.get(g) ?? (g === DEFAULT_GROUP ? INTRO_DONE : []))
      : readSteps(g);
    progressRef.current = list;
    setDone(list);
    setPhase(stageOf(list));
    setWarning(false);
    setGroup(g);
    setDaily(sim ? (demoDays.current.get(g) ?? { today }) : loadDay(g, today));
  }
  function mark(id: StepId, complete = true) {
    const previous = progressRef.current;
    if (complete === previous.includes(id)) return;
    const next = complete ? [...previous, id] : previous.filter((v) => v !== id);
    progressRef.current = next;
    setDone(next);
    if (demo) demoProgress.current.set(group, next);
    else
      try {
        localStorage.setItem(progressKey(group), JSON.stringify(next));
      } catch {
        setWarning(true);
      }
  }
  function dismiss() {
    const record = { ...daily, today: clock.today, hidden: true };
    setDaily(record);
    if (demo) demoDays.current.set(group, record);
    else
      try {
        localStorage.setItem(dailyKey(group), JSON.stringify(record));
      } catch {}
  }
  function toggleTips() {
    setDisabled(!disabled);
    if (!demo)
      try {
        localStorage.setItem(hiddenKey, disabled ? "0" : "1");
      } catch {}
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sim = params.get("demo") === "lab";
    const frame = requestAnimationFrame(() => {
      const now = sim ? DEMO : moscow();
      setClock(now);
      setDemo(sim);
      const selected = sim ? DEFAULT_GROUP : initialGroup(params);
      restore(GROUPS.includes(selected) ? selected : DEFAULT_GROUP, sim, now.today);
      if (!sim)
        try {
          setDisabled(localStorage.getItem(hiddenKey) === "1");
        } catch {}
      const target = params.get("date");
      if (sim) setPicked(nextDay(now.today));
      else if (target && inTerm(target)) {
        setPicked(target);
        setTab(1);
      }
    });
    const tick = sim
      ? undefined
      : setInterval(() => {
          const now = moscow();
          setClock(now);
          setDaily((d) => (d.today === now.today ? d : { today: now.today }));
        }, 15000);
    const info = new AbortController();
    fetch("/api/buddy", { signal: info.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d.ai) setMode(d.model === "yandexgpt-5.1" ? "YandexGPT Pro 5.1" : d.model);
      })
      .catch(() => {});
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(tick);
      info.abort();
      current.current?.abort();
    };
  }, []);
  const tipId = tip?.id;
  const tipDay = tip?.day;
  // Закрепляем один повод на день. Завершение шага не вызывает новую подсказку.
  useEffect(() => {
    if (!tipId || !tipDay || tab !== 0 || daily.hidden) return;
    const record: Daily = { ...daily, id: tipId, day: tipDay };
    function save(value: Daily) {
      setDaily(value);
      if (demo) demoDays.current.set(group, value);
      else
        try {
          localStorage.setItem(dailyKey(group), JSON.stringify(value));
        } catch {}
    }
    if (!daily.id) {
      const frame = requestAnimationFrame(() => save(record));
      return () => cancelAnimationFrame(frame);
    }
    if (daily.rank || !mode.startsWith("GigaChat")) return;
    const key = group + daily.today;
    if (attempted.current.has(key)) return;
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      attempted.current.add(key);
      const fallback = { id: tipId, day: tipDay, index: 0 };
      // Запоминаем попытку до запроса. Повторное открытие не расходует ещё один запрос.
      if (!demo)
        try {
          localStorage.setItem(dailyKey(group), JSON.stringify({ ...record, rank: fallback }));
        } catch {}
      let rank: Rank = fallback;
      try {
        const r = await fetch("/api/buddy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "tip", group, demo, done: progressRef.current }),
          signal: ctrl.signal,
        });
        if (r.ok) {
          const data = await r.json();
          if (data.id === tipId && data.day === tipDay && Number.isInteger(data.index)) rank = data;
        }
      } catch {}
      if (!ctrl.signal.aborted) save({ ...record, rank });
    }, 280);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [tipId, tipDay, daily, group, mode, tab, demo, session]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [waiting, messages, tab]);
  function clear() {
    current.current?.abort();
    current.current = null;
    setMessages([]);
    setDraft("");
    setWaiting("");
    setError("");
    setConfirm(false);
    if (input.current) input.current.style.height = "";
  }
  function changeGroup(g: string) {
    clear();
    restore(g, demo, clock.today);
    if (!demo) setStored(rememberGroup(g));
  }
  function restart() {
    clear();
    demoProgress.current.clear();
    demoDays.current.clear();
    attempted.current.clear();
    restore(DEFAULT_GROUP, true, DEMO.today);
    setDisabled(false);
    setTab(0);
    setPicked(nextDay(DEMO.today));
    setSession((n) => n + 1);
  }
  function openStep(id: StepId) {
    if (id === "schedule") {
      setTab(1);
      mark(id);
      if (window.innerWidth > 850) {
        setTab(0);
        document.querySelector<HTMLElement>('[aria-label="Дата расписания"]')?.focus();
        void ask("Какие пары в этот день?", id);
      }
      return;
    }
    const lab = id === "lab" ? suggestion(group, clock, []) : undefined;
    const step = STEPS.find((s) => s.id === id);
    if (step) void ask(lab?.id === "lab" ? lab.question : step.ask, id);
  }
  async function ask(raw: string, step?: StepId) {
    const question = raw.trim();
    if (!question || waiting || !clock.today) return;
    setTab(0);
    setDraft("");
    setWaiting(question);
    setError("");
    setConfirm(false);
    if (input.current) input.current.style.height = "";
    const data = {
      question,
      demo,
      group,
      date,
      history: messages
        .slice(-3)
        .map((m) => ({ question: m.question, answer: m.reply.answer.slice(0, 1600) })),
    };
    const ctrl = new AbortController();
    current.current = ctrl;
    const timeout = setTimeout(() => ctrl.abort(), 22000);
    try {
      let reply: Reply;
      try {
        const r = await fetch("/api/buddy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: ctrl.signal,
        });
        if (!r.ok) throw Error(String(r.status));
        reply = await r.json();
        if (!reply.answer || !Array.isArray(reply.sources)) throw Error("format");
      } catch (reason) {
        if (ctrl !== current.current) return;
        const { retrieve } = await import("@/lib/buddy/retrieve");
        const result = retrieve(data);
        reply = {
          answer: result.text,
          sources: result.sources.slice(0, 1),
          mode: "fallback",
          notice:
            reason instanceof Error && reason.message === "429"
              ? "Слишком много запросов. Ответ из базы."
              : "Ответ из локальной базы ИУ-3.",
        };
      }
      if (ctrl === current.current) {
        setMessages((prev) => [...prev.slice(-29), { question, reply, preparation: step === "lab" }]);
        if (
          step &&
          step !== "lab" &&
          !reply.answer.includes("нет выгрузки") &&
          !reply.answer.includes("не нашёл")
        )
          mark(step);
        if (step === "lab") setPhase(2);
      }
    } catch {
      if (ctrl === current.current) {
        setError("Не удалось ответить. Повтори запрос.");
        setDraft(question);
      }
    } finally {
      clearTimeout(timeout);
      if (ctrl === current.current) {
        setWaiting("");
        current.current = null;
      }
    }
  }
  return (
    <div className={css.buddy}>
      <Container>
        <div className={css.heading}>
          <h1>
            IU3 <span>Buddy</span>
          </h1>
          <label className={css.group}>
            <UsersRound size={19} />
            <select aria-label="Учебная группа" value={group} onChange={(e) => changeGroup(e.target.value)}>
              {choices.map((o) => (
                <optgroup key={o.title} label={o.title}>
                  {o.groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown size={17} />
          </label>
        </div>
        {demo && (
          <div className={css.demo}>
            <span>Демо · 16 сентября, 19:15 МСК</span>
            <button onClick={restart}>
              <RotateCcw size={14} /> Заново
            </button>
            <a href="/buddy/" title="Выйти из демо" aria-label="Выйти из демо">
              <X size={16} />
            </a>
          </div>
        )}
        {!stored && <p>Выбор группы действует до обновления страницы.</p>}
        {clock.today && !inTerm(clock.today) && (
          <p className={css.archive}>
            Доступна только выгрузка за осень 2026 года. Выбери дату в расписании.
          </p>
        )}
        <nav className={css.tabs} aria-label="Разделы Buddy">
          {tabs.map((label, i) => (
            <button
              key={label}
              aria-pressed={tab === i}
              onClick={() => {
                setTab(i);
                if (i === 1 && inTerm(clock.today)) mark("schedule");
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className={css.layout} data-tab={tab}>
          <section className={css.chat} aria-label="Чат с Buddy">
            <div className={css.chatBar}>
              <div className={css.status}>
                <span />
                {mode}
              </div>
              {!inView && (
                <button
                  className={css.toggle}
                  onClick={toggleTips}
                  aria-pressed={!disabled}
                  title={disabled ? "Включить подсказки" : "Отключить подсказки"}
                >
                  {disabled ? <LightbulbOff size={16} /> : <Lightbulb size={16} />}
                  {disabled ? "Подсказки выкл." : "Подсказки"}
                </button>
              )}
              {inView &&
                (!confirm ? (
                  <button onClick={() => setConfirm(true)}>
                    <Plus size={17} />
                    Новый чат
                  </button>
                ) : (
                  <div className={css.confirm}>
                    <button onClick={clear}>Очистить чат</button>
                    <button aria-label="Отмена" onClick={() => setConfirm(false)}>
                      <X size={17} />
                    </button>
                  </div>
                ))}
            </div>
            {inView ? (
              <div className={css.messages} aria-live="polite" role="log" ref={log}>
                {messages.map(({ question, reply, preparation }, i) => (
                  <div key={i} className={css.turn}>
                    <div className={css.bubble}>{question}</div>
                    <div className={css.answer}>
                      <span className={css.mini} aria-hidden="true">
                        <i />
                        <i />
                      </span>
                      <div>
                        <div className={css.answerText}>{reply.answer}</div>
                        {(reply.mode === "ai" || reply.retrieval) && (
                          <small className={css.notice}>
                            {[
                              reply.mode === "ai" && "Ответ модели · " + reply.model,
                              reply.retrieval && "Поиск · " + reply.retrieval,
                            ]
                              .filter(Boolean)
                              .join("  /  ")}
                          </small>
                        )}
                        {reply.notice && <small className={css.notice}>{reply.notice}</small>}
                        {preparation && (
                          <button
                            className={css.prepared}
                            aria-pressed={done.includes("lab")}
                            onClick={() => mark("lab", !done.includes("lab"))}
                          >
                            <Check size={16} />
                            {done.includes("lab") ? "Подготовка отмечена" : "Отметить подготовку"}
                          </button>
                        )}
                        <div className={css.refs}>
                          {reply.sources.map((s, j) =>
                            s.href ? (
                              <a key={j} href={s.href} target="_blank" rel="noopener noreferrer">
                                {s.label}
                                <ArrowUpRight size={14} />
                              </a>
                            ) : (
                              <span key={j}>{s.label}</span>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {waiting && (
                  <div className={css.turn}>
                    <div className={css.bubble}>{waiting}</div>
                    <div className={css.notice}>Проверяю материалы ИУ-3…</div>
                  </div>
                )}
              </div>
            ) : (
              <div className={css.intro} data-tip={!!tip}>
                <Mascot />
                {tip ? (
                  <div className={css.hint} aria-label="Подсказка Buddy">
                    <div className={css.hintTop}>
                      <span>
                        <Sparkles size={15} />
                        {daily.rank?.ai ? "Выбор GigaChat" : "По расписанию"}
                      </span>
                      <button
                        aria-label="Скрыть подсказку на сегодня"
                        title="Скрыть на сегодня"
                        onClick={dismiss}
                      >
                        <X size={17} />
                      </button>
                    </div>
                    <h2>{tip.heading}</h2>
                    <div className={css.tipSubject}>{tip.subject}</div>
                    <p>{dailyTipText(tip, daily.rank)}</p>
                    <button
                      className={css.tipLink}
                      onClick={() => {
                        dismiss();
                        void ask(tip.question, tip.id);
                      }}
                    >
                      {tip.action} <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <h2>Привет, я Бадди!</h2>
                    <p>
                      Помогу разобраться с парами, учёбой
                      <br />и первыми днями на ИУ-3.
                    </p>
                  </>
                )}

                <div className={css.chips}>
                  {chips.map((c) => (
                    <button
                      key={c.label}
                      onClick={() =>
                        ask(
                          c.ask,
                          c.Icon === CalendarDays ? "schedule" : c.Icon === MapPin ? "room" : undefined,
                        )
                      }
                    >
                      <c.Icon size={16} />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {error && <div role="alert">{error}</div>}
            <form
              className={css.compose}
              onSubmit={(e) => {
                e.preventDefault();
                void ask(draft);
              }}
            >
              <textarea
                aria-label="Сообщение для Buddy"
                ref={input}
                placeholder="Задай вопрос…"
                value={draft}
                maxLength={900}
                rows={1}
                onChange={(e) => {
                  setDraft(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(108, e.target.scrollHeight) + "px";
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void ask(draft);
                  }
                }}
              />
              <button aria-label="Отправить" disabled={!draft.trim() || !!waiting || !clock.today}>
                <ArrowUp size={23} strokeWidth={2.3} />
              </button>
            </form>
            {mode !== "База ИУ-3" && (
              <div className={css.privacy}>
                Сообщения передаются в {mode.startsWith("GigaChat") ? "GigaChat" : "Yandex AI Studio"}. Не
                указывай личные данные.
              </div>
            )}
          </section>
          <aside className={css.side}>
            {clock.today ? (
              <Timeline
                group={group}
                date={date}
                clock={clock}
                choose={(s) => {
                  setPicked(s === clock.today ? "" : s);
                  mark("schedule");
                }}
              />
            ) : (
              <div className={css.schedule} aria-busy="true" />
            )}
            <Checklist
              done={done}
              phase={phase}
              select={setPhase}
              mark={mark}
              open={openStep}
              busy={!!waiting}
              warning={warning}
            />
          </aside>
        </div>
      </Container>
    </div>
  );
}
