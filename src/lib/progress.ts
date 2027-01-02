"use client";

/**
 * Strictly-local V1 progress (spec 07 §3): no accounts, no cookies, no server.
 * Keys: fynou_mode (raw), last_visited_sim (JSON), practiced_sims (JSON string[]).
 */
import { useCallback, useEffect, useState } from "react";

export const STORAGE_KEYS = {
  mode: "fynou_mode",
  last: "last_visited_sim",
  practiced: "practiced_sims",
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode) — progress simply won't persist */
  }
}

export interface LastVisitedSim {
  code: string;
  title: string;
  at: number;
}

export function saveLastVisited(sim: Omit<LastVisitedSim, "at">): void {
  writeJson(STORAGE_KEYS.last, { ...sim, at: Date.now() });
}

export function readLastVisited(): LastVisitedSim | null {
  return readJson<LastVisitedSim | null>(STORAGE_KEYS.last, null);
}

export function usePracticed(): { ids: string[]; toggle: (code: string) => void; has: (code: string) => boolean } {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    setIds(readJson<string[]>(STORAGE_KEYS.practiced, []));
  }, []);
  const toggle = useCallback((code: string) => {
    setIds((prev) => {
      const next = prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code];
      writeJson(STORAGE_KEYS.practiced, next);
      return next;
    });
  }, []);
  const has = useCallback((code: string) => ids.includes(code), [ids]);
  return { ids, toggle, has };
}
