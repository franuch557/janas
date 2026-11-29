// Kamienie milowe: skromne znaczki za konkretne rzeczy (liczba zadań, godziny, seria,
// arkusze, fiszki, lektury). Liczone z istniejących zdarzeń, bez osobnego zapisu.

import type { ActiveEvents } from './events';
import { addDays } from './dates';

export interface Milestone {
  id: string;
  group: string;
  name: string;
  /** Postęp do progu (0–1) i opis, np. „87 z 100”. */
  progress: number;
  detail: string;
  done: boolean;
}

export interface MilestoneInput {
  active: ActiveEvents;
  days: Set<string>;
  today: string;
  cardReviews: number;
  /** id epoki → [lektury opanowane, wszystkie] */
  epochs: { name: string; done: number; total: number }[];
}

/** Najdłuższa seria dni nauki z rzędu (bez dni zapasowych). */
export function bestStreak(days: Set<string>): number {
  const sorted = [...days].sort();
  let best = 0;
  let cur = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    cur = prev && addDays(prev, 1) === d ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}

const ladder = (group: string, id: string, label: (n: number) => string, steps: number[], value: number, suffix = ''): Milestone[] =>
  steps.map((n) => ({ id: `${id}-${n}`, group, name: label(n), progress: Math.min(1, value / n), detail: `${Math.min(value, n)} z ${n}${suffix}`, done: value >= n }));

export function milestones(i: MilestoneInput): Milestone[] {
  const solved = new Set(i.active.results.filter((r) => r.src !== 'ćwiczenie' || r.max > 0).map((r) => r.task)).size;
  const hours = Math.floor((i.active.results.filter((r) => !r.session).reduce((a, r) => a + r.sec, 0) + i.active.sessions.reduce((a, s) => a + s.sec, 0)) / 3600);
  const streak = bestStreak(i.days);
  const mocks = i.active.sessions.filter((s) => s.mode === 'arkusz' && s.total > 0 && s.graded >= s.total && s.max > 0);
  const bestMock = mocks.reduce((a, s) => Math.max(a, Math.round((s.pts / s.max) * 100)), 0);
  const out: Milestone[] = [
    ...ladder('Zadania', 'zad', (n) => `${n} rozwiązanych zadań`, [10, 50, 100, 250, 500, 1000], solved),
    ...ladder('Czas nauki', 'godz', (n) => `${n} godzin nauki`, [5, 10, 25, 50, 100], hours, ' h'),
    ...ladder('Seria', 'seria', (n) => `${n} dni nauki z rzędu`, [3, 7, 14, 30], streak, ' dni'),
    {
      id: 'arkusz-1',
      group: 'Arkusze',
      name: 'Pierwszy cały arkusz',
      progress: mocks.length ? 1 : 0,
      detail: mocks.length ? `${mocks.length} ${mocks.length === 1 ? 'arkusz' : 'arkusze'}` : 'jeszcze żadnego',
      done: mocks.length > 0,
    },
    ...[50, 70, 85].map((p) => ({
      id: `arkusz-${p}`,
      group: 'Arkusze',
      name: `Arkusz na co najmniej ${p}%`,
      progress: Math.min(1, bestMock / p),
      detail: bestMock ? `najlepiej ${bestMock}%` : 'brak wyniku',
      done: bestMock >= p,
    })),
    ...ladder('Fiszki', 'fiszki', (n) => `${n} powtórek fiszek`, [50, 200, 1000], i.cardReviews),
    ...i.epochs
      .filter((e) => e.total > 0)
      .map((e) => ({
        id: `epoka-${e.name}`,
        group: 'Lektury',
        name: `Wszystkie lektury: ${e.name}`,
        progress: e.done / e.total,
        detail: `${e.done} z ${e.total}`,
        done: e.done >= e.total,
      })),
  ];
  return out;
}

/** Minuty w tygodniu (poniedziałek–niedziela) z ustawień dni albo własny cel. */
export function weekGoalMinutes(dayMinutes: number[], custom: number | null | undefined): number {
  return custom && custom > 0 ? custom : dayMinutes.reduce((a, b) => a + b, 0);
}
