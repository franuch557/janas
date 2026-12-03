// Biegłość tematów i prognoza wyniku ze zdarzeń wyników.
//
// Model (zamiast zwykłej średniej z ostatnich wyników):
// - poprawka na zgadywanie: w zamkniętych A–D trafia się 25% bez wiedzy, więc wynik
//   przeliczam (p − 0,25)/(1 − 0,25) – jedno trafione zadanie nie znaczy „umiem”,
// - ostrożny start: do wyniku z tematu dokładam 3 „wirtualne punkty” na poziomie ogólnym
//   przedmiotu, więc z jednego zadania za 1 pkt temat nie dostaje 100%,
// - zapominanie: starsze wyniki ważą mniej (połowa wagi po 45 dniach),
// - podpowiedzi obniżają wynik (−20% za każdą, najwyżej −60%),
// - pewność rośnie z liczbą punktów do zdobycia w temacie,
// - samoocena waży 0,7: uczniowie zwykle przeceniają własne rozwiązania otwarte.
// Prognoza przedmiotu: wszystkie działy według wag z arkuszy (bez wyników = poziom ogólny),
// połączona z wynikami arkuszy próbnych, z przedziałem niepewności.

import type { ResultEvent, SessionEvent, SubjectId } from '../model';
import { addDays, diffDays } from './dates';

export interface TopicMastery {
  /** 0..1 albo null, gdy brak wyników. */
  value: number | null;
  results: number;
  /** Pewność oceny 0..1 (ile „prawdziwych” punktów stoi za wynikiem). */
  confidence?: number;
  /** Surowy odsetek punktów (bez poprawek), do pokazania obok. */
  raw?: number | null;
}

export const PRIOR_POINTS = 3;
const HALF_LIFE_DAYS = 45;
export const HALF_LIFE_BASE = HALF_LIFE_DAYS;
const GUESS = 0.25;
export const DEFAULT_PRIOR = 0.4;

/** Wynik zadania po poprawce na zgadywanie (zamknięte) i podpowiedzi. */
function adjusted(r: ResultEvent): number {
  let p = r.max > 0 ? r.pts / r.max : 0;
  if (r.choice && Object.keys(r.choice).length) p = Math.max(0, (p - GUESS) / (1 - GUESS));
  return p * (1 - 0.2 * Math.min(3, r.hints ?? 0));
}

/** Waga oceny: samoocena liczy się słabiej niż ocena z klucza albo Claude'a. */
export const SELF_WEIGHT = 0.7;
export const gradeWeight = (r: Pick<ResultEvent, 'by'>) => (r.by === 'samoocena' ? SELF_WEIGHT : 1);

function decay(r: ResultEvent, ref: string | undefined, halfLife = HALF_LIFE_DAYS): number {
  if (!ref) return gradeWeight(r);
  const age = Math.max(0, diffDays(ref, r.d));
  return Math.pow(0.5, age / halfLife) * gradeWeight(r);
}

/** Udane powtórki wydłużają pamięć: każda (co najmniej 3 dni po poprzedniej) ×1,5, najwyżej 150 dni. */
export const REVIEW_GAP_DAYS = 3;
export const REVIEW_GROWTH = 1.5;
export const MAX_HALF_LIFE = 150;
export function topicHalfLife(results: ResultEvent[]): number {
  const days = [...new Set(results.filter((r) => r.max > 0 && adjusted(r) >= 0.6).map((r) => r.d))].sort();
  let n = 0;
  let last: string | null = null;
  for (const d of days) {
    if (last === null) last = d;
    else if (diffDays(d, last) >= REVIEW_GAP_DAYS) {
      n++;
      last = d;
    }
  }
  return Math.min(MAX_HALF_LIFE, HALF_LIFE_DAYS * Math.pow(REVIEW_GROWTH, n));
}

/** Ogólny poziom przedmiotu (z poprawkami), ostrożnie ściągnięty do 40% przy małej liczbie danych. */
export function subjectPrior(results: ResultEvent[], subjectId: SubjectId, until?: string): number {
  const mine = results.filter((r) => r.subj === subjectId && r.max > 0 && (!until || r.d <= until));
  let p = 0;
  let m = 0;
  for (const r of mine) {
    const w = decay(r, until ?? mine.reduce((a, x) => (x.d > a ? x.d : a), r.d));
    p += adjusted(r) * r.max * w;
    m += r.max * w;
  }
  const K = 8;
  return (p + K * DEFAULT_PRIOR) / (m + K);
}

export function topicMastery(results: ResultEvent[], subjectId: SubjectId, topicId: string, until?: string, prior = DEFAULT_PRIOR): TopicMastery {
  const mine = results.filter((r) => r.subj === subjectId && r.topics.includes(topicId) && r.max > 0 && (!until || r.d <= until));
  if (!mine.length) return { value: null, results: 0, confidence: 0, raw: null };
  const last = [...mine].sort((a, b) => a.at - b.at).slice(-8);
  const ref = until ?? last[last.length - 1].d;
  const hl = topicHalfLife(mine);
  let p = 0;
  let m = 0;
  let rawP = 0;
  let rawM = 0;
  for (const r of last) {
    const share = r.max / r.topics.length;
    const w = decay(r, ref, hl);
    p += adjusted(r) * share * w;
    m += share * w;
    rawP += r.pts / r.topics.length;
    rawM += share;
  }
  const value = (p + PRIOR_POINTS * prior) / (m + PRIOR_POINTS);
  return { value, results: mine.length, confidence: m / (m + PRIOR_POINTS), raw: rawM > 0 ? rawP / rawM : null };
}

export function masteryMap(results: ResultEvent[], subjectId: SubjectId, topicIds: string[], until?: string): Record<string, TopicMastery> {
  const prior = subjectPrior(results, subjectId, until);
  const out: Record<string, TopicMastery> = {};
  for (const t of topicIds) out[t] = topicMastery(results, subjectId, t, until, prior);
  return out;
}

/**
 * Premia priorytetu za powtarzające się słabe wyniki w temacie z 30 dni:
 * od drugiego wyniku poniżej 50% +0,2 za każdy, najwyżej +0,6.
 */
export function weakBoost(results: ResultEvent[], subjectId: SubjectId, topicId: string, date: string): number {
  const n = results.filter(
    (r) => r.subj === subjectId && r.topics.includes(topicId) && r.max > 0 && r.pts / r.max < 0.5 && diffDays(date, r.d) >= 0 && diffDays(date, r.d) <= 30,
  ).length;
  if (n < 2) return 0;
  return Math.min(0.6, 0.2 * (n - 1));
}

export interface Forecast {
  /** Prognoza w procentach albo null, gdy za mało danych. */
  pct: number | null;
  /** Przedział niepewności (procenty). */
  low?: number | null;
  high?: number | null;
  coverage: number;
  results: number;
  /** Czego brakuje do prognozy. */
  missing: 'diagnoza' | null;
  /** Z czego składa się prognoza (do wyjaśnienia na ekranie). */
  parts?: { topicsWithData: number; topicsTotal: number; mocks: number; mockPct: number | null; prior: number; calibration?: Calibration | null; widened?: boolean };
}

export const FORECAST_MIN_RESULTS = 8;
export const FORECAST_MIN_COVERAGE = 0.4;

export interface ForecastExtra {
  /** Poziom ogólny przedmiotu (dla działów bez wyników). */
  prior?: number;
  /** Arkusze próbne: wynik 0..1 i wiek w dniach. */
  mocks?: { pct: number; age: number }[];
  /** Jak trafiały wcześniejsze prognozy (z arkuszy próbnych). */
  calibration?: Calibration | null;
}

export interface Calibration {
  /** ile arkuszy próbnych porównano z prognozą sprzed nich */
  n: number;
  /** średni błąd w punktach procentowych */
  mae: number;
  /** średnio: wynik arkusza minus prognoza (dodatni: prognoza zaniżała) */
  bias: number;
}

/**
 * Prognoza przedmiotu: wszystkie działy według wag z arkuszy CKE (dział bez wyników = poziom
 * ogólny przedmiotu), połączona z arkuszami próbnymi (do 60% wagi, nowsze ważą więcej).
 * Pokazywana po diagnozie albo przy co najmniej 8 wynikach z działów o łącznej wadze 40%.
 */
export function forecast(weights: Record<string, number>, mastery: Record<string, TopicMastery>, diagnosed: boolean, extra: ForecastExtra = {}): Forecast {
  const prior = extra.prior ?? DEFAULT_PRIOR;
  let total = 0;
  let sum = 0;
  let coverage = 0;
  let results = 0;
  let conf = 0;
  let withData = 0;
  for (const [topic, w] of Object.entries(weights)) {
    if (w <= 0) continue;
    const m = mastery[topic];
    total += w;
    if (!m || m.value == null) {
      sum += w * prior;
      continue;
    }
    sum += w * m.value;
    coverage += w;
    results += m.results;
    conf += w * (m.confidence ?? 0.5);
    withData++;
  }
  const enough = coverage > 0 && (diagnosed || (results >= FORECAST_MIN_RESULTS && coverage >= FORECAST_MIN_COVERAGE));
  if (!enough || total <= 0) return { pct: null, low: null, high: null, coverage, results, missing: 'diagnoza' };
  let est = sum / total;
  // arkusze próbne: najpełniejszy sprawdzian umiejętności (także czasu i zmęczenia)
  const mocks = (extra.mocks ?? []).filter((x) => x.age <= 90);
  let mockPct: number | null = null;
  let mockW = 0;
  if (mocks.length) {
    let a = 0;
    let b = 0;
    for (const x of mocks) {
      const w = Math.pow(0.5, x.age / 30);
      a += x.pct * w;
      b += w;
    }
    mockPct = a / b;
    mockW = Math.min(0.6, 0.3 * Math.min(2, b));
    est = est * (1 - mockW) + mockPct * mockW;
  }
  // niepewność: maleje z pewnością działów i arkuszami
  const certainty = Math.min(1, conf / total + mockW * 0.6);
  const baseSpread = 0.04 + 0.18 * (1 - certainty);
  let spread = baseSpread;
  // kalibracja: gdy wcześniejsze prognozy chybiały bardziej niż przedział, przedział się poszerza
  const cal = extra.calibration && extra.calibration.n >= 2 ? extra.calibration : null;
  if (cal) spread = Math.max(spread, Math.min(0.3, (cal.mae / 100) * 1.1));
  const pct = Math.round(est * 100);
  return {
    pct,
    low: Math.max(0, Math.round((est - spread) * 100)),
    high: Math.min(100, Math.round((est + spread) * 100)),
    coverage,
    results,
    missing: null,
    parts: { topicsWithData: withData, topicsTotal: Object.values(weights).filter((w) => w > 0).length, mocks: mocks.length, mockPct: mockPct == null ? null : Math.round(mockPct * 100), prior: Math.round(prior * 100), calibration: extra.calibration ?? null, widened: spread > baseSpread },
  };
}

export function isDiagnosed(sessions: SessionEvent[], subjectId: SubjectId): boolean {
  return sessions.some((s) => s.mode === 'diagnoza' && s.subj === subjectId);
}

/**
 * Sprawdzenie prognozy: dla każdego arkusza próbnego liczę prognozę z danych sprzed niego
 * (wyniki do poprzedniego dnia, wcześniejsze arkusze) i porównuję z wynikiem arkusza.
 */
export function forecastCalibration(results: ResultEvent[], sessions: SessionEvent[], subjectId: SubjectId, weights: Record<string, number>): Calibration | null {
  const mocks = sessions
    .filter((s) => s.subj === subjectId && s.mode === 'arkusz' && s.max > 0 && s.total > 0 && s.graded >= s.total && !s.part)
    .sort((a, b) => a.d.localeCompare(b.d));
  const errs: number[] = [];
  for (const m of mocks) {
    const until = addDays(m.d, -1);
    const before = results.filter((r) => r.d <= until);
    if (!before.length) continue;
    const mm = masteryMap(before, subjectId, Object.keys(weights), until);
    const earlier = mockInputs(sessions.filter((s) => s.d <= until), subjectId, until);
    const f = forecast(weights, mm, true, { prior: subjectPrior(before, subjectId, until), mocks: earlier });
    if (f.pct == null) continue;
    errs.push(Math.round((m.pts / m.max) * 100) - f.pct);
  }
  if (!errs.length) return null;
  const mae = errs.reduce((a, e) => a + Math.abs(e), 0) / errs.length;
  const bias = errs.reduce((a, e) => a + e, 0) / errs.length;
  return { n: errs.length, mae: Math.round(mae * 10) / 10, bias: Math.round(bias * 10) / 10 };
}

/** Arkusze próbne przedmiotu do prognozy (oceniony cały arkusz). */
export function mockInputs(sessions: SessionEvent[], subjectId: SubjectId, today: string): { pct: number; age: number }[] {
  return sessions
    .filter((s) => s.subj === subjectId && s.mode === 'arkusz' && s.max > 0 && s.total > 0 && s.graded >= s.total && !s.part)
    .map((s) => ({ pct: s.pts / s.max, age: Math.max(0, diffDays(today, s.d)) }));
}
