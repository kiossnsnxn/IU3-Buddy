import { GROUPS } from "./schedule";

export const BUDDY_GROUPS = GROUPS.filter((g) => /^ИУ3С?-[12][0-9]Б$/.test(g));
export const DEFAULT_GROUP = GROUPS.includes("ИУ3-12Б") ? "ИУ3-12Б" : GROUPS[0];
const storageKey = "iu3.buddy.group";

// В сокращённом номере без суффикса подразумевается бакалавриат ИУ3.
export function resolveGroup(value?: string | null) {
  const name = value?.trim().toUpperCase().replace(/[–—]/g, "-");
  if (!name) return;
  const id = /^\d{2}$/.test(name) ? "ИУ3-" + name + "Б" : name;
  return GROUPS.includes(id) ? id : undefined;
}

export function initialGroup(params: URLSearchParams) {
  const requested = resolveGroup(params.get("group"));
  if (requested) return requested;
  try {
    return resolveGroup(localStorage.getItem(storageKey)) ?? DEFAULT_GROUP;
  } catch {
    return DEFAULT_GROUP;
  }
}

export function rememberGroup(group: string) {
  const url = new URL(location.href);
  if (url.searchParams.has("group")) {
    url.searchParams.set("group", group);
    history.replaceState(history.state, "", url);
  }
  try {
    localStorage.setItem(storageKey, group);
    return true;
  } catch {
    return false;
  }
}
