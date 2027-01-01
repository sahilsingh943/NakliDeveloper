"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import type { Note } from "./notes.ts";

export type Progress = Record<string, { at: number; of: number; seen: number }>;

/** Fired on every change. `detail` is set only when a person made it, not when the account filled it in. */
export const EVENT = "nakli-store";
export type Change = { key: string; before: unknown; after: unknown };
const cache = new Map<string, { raw: string | null; value: unknown }>();

export function read<T>(key: string, empty: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {} // storage blocked: behave as empty
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value = empty;
  try {
    if (raw) value = JSON.parse(raw);
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

/** Writes what came from the account. */
export function put(key: string, value: unknown) {
  if (value === undefined) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
  dispatchEvent(new Event(EVENT));
}

export function subscribe(changed: () => void) {
  addEventListener(EVENT, changed);
  addEventListener("storage", changed);
  return () => {
    removeEventListener(EVENT, changed);
    removeEventListener("storage", changed);
  };
}

/** State kept in this browser. `empty` must be a stable reference. Returns false if saving failed. */
function useStored<T>(key: string, empty: T): [T, (change: (now: T) => T) => boolean] {
  const value = useSyncExternalStore(subscribe, () => read(key, empty), () => empty);
  const update = useCallback(
    (change: (now: T) => T) => {
      const before = read(key, empty);
      const after = change(before);
      try {
        localStorage.setItem(key, JSON.stringify(after));
      } catch {
        return false;
      }
      dispatchEvent(new CustomEvent<Change>(EVENT, { detail: { key, before, after } }));
      return true;
    },
    [key, empty],
  );
  return [value, update];
}

const NO_IDS: string[] = [];
const NO_NOTES: Note[] = [];
const NO_PROGRESS: Progress = {};
const DARK: "dark" | "light" = "dark";

export const useProgress = () => useStored("nakli:progress", NO_PROGRESS);
export const useNotes = (videoId: string) => useStored(`nakli:notes:${videoId}`, NO_NOTES);

export function useMyList() {
  const [ids, update] = useStored("nakli:list", NO_IDS);
  const toggle = (id: string) =>
    update((now) => (now.includes(id) ? now.filter((x) => x !== id) : [id, ...now]));
  return { ids, toggle };
}

export function useTheme() {
  const [theme, update] = useStored("nakli:theme", DARK);
  // Follows a change made in another tab, and puts back what React's development remount clears.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next; // also works where storage is blocked
    update(() => next);
  };
  return { dark: theme === "dark", toggle };
}
