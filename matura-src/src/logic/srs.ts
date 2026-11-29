import { addDays } from './dates';

/** Odstępy powtórek w dniach. */
export const INTERVALS = [1, 3, 7, 14, 30] as const;

/**
 * Odstęp do następnej powtórki zależny od ostatniego wyniku:
 * poniżej 50% – 1 dzień, 50–69% – 3 dni, 70–89% – 7 dni, od 90% – 14 dni.
 */
export function intervalFor(result: number): number {
  if (result < 50) return 1;
  if (result < 70) return 3;
  if (result < 90) return 7;
  return 14;
}

export function stepFor(result: number): number {
  return INTERVALS.indexOf(intervalFor(result) as (typeof INTERVALS)[number]);
}

export type SrsStatus = 'nowe' | 'do powtórki' | 'zrobione';

export interface SrsState {
  status: SrsStatus;
  step: number;
  nextReview: string | null;
  lastDate: string | null;
  lastPct: number | null;
  attempts: number;
}

export const NEW_SRS: SrsState = { status: 'nowe', step: 0, nextReview: null, lastDate: null, lastPct: null, attempts: 0 };

/**
 * Stan powtórki po kolejnym wyniku. Wynik od 90% po powtórce 14-dniowej daje
 * jeszcze jedną po 30 dniach; wynik od 90% po niej kończy zadanie.
 */
export function nextSrs(prev: SrsState, pct: number, date: string): SrsState {
  const r = Math.max(0, Math.min(100, Math.round(pct)));
  const finished = r >= 90 && prev.step === 4 && prev.attempts > 0;
  // ponowna próba tego samego dnia po słabym wyniku: najwyżej 3 dni (jeszcze nie utrwalone)
  const sameDayRetry = prev.lastDate === date && (prev.lastPct ?? 100) < 50;
  const base = sameDayRetry ? Math.min(stepFor(r), 1) : stepFor(r);
  // ≥ 90% po powtórce 14-dniowej: następna za 30 dni
  const step = r >= 90 && prev.step >= 3 && prev.attempts > 0 ? 4 : base;
  return {
    status: finished ? 'zrobione' : 'do powtórki',
    step,
    nextReview: finished ? null : addDays(date, INTERVALS[step]),
    lastDate: date,
    lastPct: r,
    attempts: prev.attempts + 1,
  };
}

/**
 * Wynik użyty do odstępu, gdy uczeń ocenił trudność w sesji powtórek: o odstępie decyduje
 * ocena (nie umiem – 1 dzień, trudne – 3 dni, dobrze – 7 dni, łatwe – 14 dni), a słaby wynik
 * (poniżej 50%) ogranicza ją do 3 dni – „łatwe” przy błędnej odpowiedzi nie daje długiej przerwy.
 */
export const RATE_PCT: Record<1 | 2 | 3 | 4, number> = { 1: 30, 2: 60, 3: 80, 4: 95 };
export const effectivePct = (pct: number, rate?: 1 | 2 | 3 | 4) => (rate ? Math.min(RATE_PCT[rate], pct < 50 ? 60 : 100) : pct);

export function srsFromHistory(history: { d: string; pct: number; rate?: 1 | 2 | 3 | 4 }[]): SrsState {
  let s = NEW_SRS;
  for (const h of history) s = nextSrs(s, effectivePct(h.pct, h.rate), h.d);
  return s;
}

export function isDue(s: SrsState, date: string): boolean {
  return s.status === 'do powtórki' && s.nextReview != null && s.nextReview <= date;
}
