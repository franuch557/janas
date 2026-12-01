// Historia planu (na tym urządzeniu): jakie zadania były zaplanowane w ostatnich
// dniach. Plan liczy się zawsze od dziś, więc bez tej historii zadania z wczoraj,
// których nie zrobiono, nie wiedziałyby, że są zaległe.

import { addDays } from './dates';

const KEY = 'matura2027-plan-historia';
const KEEP_DAYS = 14;
export const MISSED_DAYS = 7;

type History = Record<string, string[]>;

export function readPlanHistory(): History {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === 'object' ? (v as History) : {};
  } catch {
    return {};
  }
}

/** Zapisuje zadania zaplanowane na dany dzień (nadpisuje) i usuwa wpisy starsze niż 14 dni. */
export function savePlanDay(date: string, taskIds: string[]) {
  try {
    const h = readPlanHistory();
    // ostatnia wersja planu dnia: zadanie usunięte ręcznie nie wraca jako zaległe
    h[date] = [...new Set(taskIds)];
    const cut = addDays(date, -KEEP_DAYS);
    for (const k of Object.keys(h)) if (k < cut) delete h[k];
    localStorage.setItem(KEY, JSON.stringify(h));
  } catch {
    /* brak pamięci przeglądarki: bez nadrabiania */
  }
}

/**
 * Zaległe zadania: zaplanowane w ostatnich 7 dniach (przed dziś), bez wyniku od dnia,
 * na który były zaplanowane. Najstarszy dzień wygrywa.
 */
export function missedTasks(history: History, today: string, results: { task: string; d: string }[]): { id: string; date: string }[] {
  const from = addDays(today, -MISSED_DAYS);
  const out = new Map<string, string>();
  for (const date of Object.keys(history).sort()) {
    if (date < from || date >= today) continue;
    for (const id of history[date]) {
      if (out.has(id)) continue;
      if (results.some((r) => r.task === id && r.d >= date)) continue;
      out.set(id, date);
    }
  }
  return [...out].map(([id, date]) => ({ id, date }));
}

// ---------- dział tygodnia (żeby plan nie zmieniał go przy każdym przeliczeniu) ----------

const BLOCKS_KEY = 'matura2027-dzialy-tygodnia';
export type Blocks = Record<string, { topic: string; start: string }>;

export function readBlocks(): Blocks {
  try {
    const v = JSON.parse(localStorage.getItem(BLOCKS_KEY) ?? '{}') as unknown;
    return v && typeof v === 'object' ? (v as Blocks) : {};
  } catch {
    return {};
  }
}

export function saveBlocks(b: Blocks | undefined) {
  if (!b) return;
  try {
    localStorage.setItem(BLOCKS_KEY, JSON.stringify(b));
  } catch {
    /* bez zapisu: dział wybiera się od nowa */
  }
}
