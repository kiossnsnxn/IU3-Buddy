"use client";

import { useCallback, useEffect, useState } from "react";
import { lastKnownEvents, loadEvents, type LoadResult } from "@/lib/events/store";

export type EventsState = LoadResult & { loading: boolean };

const INITIAL: EventsState = { events: [], failed: [], error: false, loading: true };

/**
 * Афиша для компонентов: пока идёт загрузка, показываем последнюю удачную
 * афишу из localStorage (как приложение показывает кэш), затем свежую.
 */
export function useEvents() {
  const [state, setState] = useState<EventsState>(INITIAL);

  const run = useCallback((force: boolean) => {
    let alive = true;
    // Микрозадача: состояние меняем не синхронно внутри эффекта
    Promise.resolve()
      .then(() => {
        if (!alive) return;
        const last = lastKnownEvents();
        setState((s) => ({ ...s, loading: true, error: false, events: s.events.length ? s.events : last }));
        return loadEvents(force);
      })
      .then((result) => {
        if (alive && result) setState({ ...result, loading: false });
      })
      .catch(() => {
        if (alive) setState((s) => ({ ...s, loading: false, error: s.events.length === 0 }));
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => run(false), [run]);

  const reload = useCallback(() => {
    run(true);
  }, [run]);

  return { ...state, reload };
}
