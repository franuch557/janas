// Poziom umiejętności z matematyki (src/data/skills.ts) z uwzględnieniem trudności zadań.
//
// Model w stylu Elo / Rascha (skala logitowa):
// - każda umiejętność ma poziom θ, każde zadanie trudność b,
// - szansa na rozwiązanie: p = σ(θ − b); w zadaniach zamkniętych z wyborem
//   doliczam zgadywanie: p = 0,25 + 0,75·σ(θ − b),
// - po zadaniu: θ += K · w · (wynik − p) / √(liczba umiejętności zadania),
//   więc trudne zadanie rozwiązane dobrze podnosi poziom mocno, a łatwe zawalone mocno go obniża,
// - wynik to odsetek punktów (częściowe punkty liczą się proporcjonalnie, 2 z 4 = 0,5),
//   każda odsłonięta podpowiedź obniża go o 20% (najwyżej o 60%),
// - K maleje z liczbą danych (pierwsze zadania mocno przesuwają poziom, potem stabilnie),
// - waga w rośnie z liczbą punktów zadania (√max, najwyżej 2); to samo zadanie powtórzone
//   w ciągu 60 dni waży połowę (można pamiętać odpowiedź), samoocena waży 0,7,
// - zapominanie: po 21 dniach bez ćwiczenia poziom powoli wraca do startowego
//   (połowa różnicy po kolejnych 60 dniach), a pewność wyniku maleje tak samo.
// Trudność zadań CKE: wstępna ocena z poziomu arkusza, punktów, typu i miejsca w arkuszu.
// Przy jednym uczniu nie da się jej uczciwie „douczyć” z wyników (wynik ucznia mierzy ucznia),
// więc jest stała; da się ją poprawić z wyników wielu osób.

import type { ResultEvent } from '../model';
import { GENERATOR_SKILL, MATH_SKILLS, SKILL_BY_ID } from '../data/skills';
import { gradeWeight } from './mastery';
import { diffDays } from './dates';
import type { CkeExam } from './cke';

/** Wyniki sprzed tej daty nie liczą się w nowym systemie (start od zera). */
export const SKILLS_SINCE = '2026-12-02';

const GUESS = 0.25;
const K_MAX = 1.2;
const K_MIN = 0.3;
const K_HALF = 4;
const GRACE_DAYS = 21;
const FORGET_HALF_DAYS = 60;
const REPEAT_DAYS = 60;
const THETA_START = 0;
const THETA_LIMIT = 4;
const CONF_K = 3;

export interface TaskInfo {
  skills: string[];
  /** trudność w logitach: 0 = typowe zadanie z podstawy, ujemna = łatwe */
  b: number;
  /** poziom wykonania w CKE (%), gdy jest w sprawozdaniu */
  cke?: number;
}

export interface SkillRating {
  skillId: string;
  /** poziom w logitach */
  theta: number;
  /** szansa na typowe zadanie z podstawy (σ(θ)), 0..1 */
  value: number;
  /** ilość danych po zapominaniu (zadania ważone punktami) */
  evidence: number;
  /** pewność 0..1 */
  confidence: number;
  attempts: number;
  /** data ostatniego zadania */
  last: string;
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Wstępna trudność zadania CKE (logity). */
export function priorDifficulty(t: { level: 'podstawowy' | 'rozszerzony'; maxPoints: number; closed: boolean; pos: number }): number {
  let b = -1.2 + 0.8 * clamp(t.pos, 0, 1) + 0.35 * (Math.min(t.maxPoints, 6) - 1);
  if (!t.closed) b += 0.3;
  if (t.level === 'rozszerzony') b += 1;
  return clamp(b, -2.5, 3);
}

/**
 * Trudność z poziomu wykonania zadania w CKE (odsetek punktów u wszystkich zdających).
 * Zamknięte: najpierw poprawka na zgadywanie. Podstawa: przeciętny zdający ma θ = 0;
 * rozszerzenie zdają mocniejsi uczniowie, więc ich przeciętny poziom to θ = 0,5.
 */
export function easinessDifficulty(pct: number, level: 'podstawowy' | 'rozszerzony', closed: boolean): number {
  let p = pct / 100;
  if (closed) p = (p - GUESS) / (1 - GUESS);
  p = clamp(p, 0.03, 0.97);
  const b = Math.log((1 - p) / p) + (level === 'rozszerzony' ? 0.5 : 0);
  return clamp(b, -3, 3.5);
}

/** Trudność zadania z generatora: „r-…” to rozszerzenie. */
export function generatorDifficulty(gen: string): number {
  return gen.startsWith('r-') ? 0.7 : -0.5;
}

// ---------- dane zadań (ładowane razem z arkuszami) ----------

const TASKS = new Map<string, TaskInfo>();

type SkillMapRaw = Record<string, Record<string, string[] | { s: string[] }> | string>;

/** Rejestruje umiejętności i trudność zadań CKE z matematyki. */
export function setSkillTasks(exams: CkeExam[], raw: unknown, easinessRaw?: unknown): void {
  TASKS.clear();
  const map = (raw ?? {}) as SkillMapRaw;
  const easy = (easinessRaw ?? {}) as Record<string, Record<string, number> | string>;
  for (const e of exams) {
    const m = map[e.id];
    if (!m || typeof m === 'string') continue;
    const n = e.tasks.length;
    e.tasks.forEach((t, i) => {
      const v = m[t.nr];
      const skills = (Array.isArray(v) ? v : v?.s ?? []).filter((s) => SKILL_BY_ID[s]);
      if (!skills.length) return;
      const closed = t.type === 'zamknięte';
      const ex = easy[e.id];
      const pct = ex && typeof ex === 'object' ? ex[t.nr] : undefined;
      const b = typeof pct === 'number' ? easinessDifficulty(pct, e.level, closed) : priorDifficulty({ level: e.level, maxPoints: t.maxPoints, closed, pos: n > 1 && !t.text ? i / (n - 1) : 0.5 });
      TASKS.set(t.id, { skills, b, ...(typeof pct === 'number' ? { cke: pct } : {}) });
    });
  }
}

export function taskInfo(taskId: string): TaskInfo | null {
  const t = TASKS.get(taskId);
  if (t) return t;
  if (taskId.startsWith('gen-')) {
    const gen = taskId.slice(4).replace(/-\d+$/, '');
    const s = GENERATOR_SKILL[gen];
    if (s) return { skills: [s], b: generatorDifficulty(gen) };
  }
  return null;
}

// ---------- obliczanie poziomu ----------

interface State {
  theta: number;
  n: number;
  attempts: number;
  last: string;
}

/** Zapominanie po `days` dniach przerwy: 1 = bez zmian. */
export function forgetFactor(days: number): number {
  if (days <= GRACE_DAYS) return 1;
  return Math.pow(0.5, (days - GRACE_DAYS) / FORGET_HALF_DAYS);
}

function decayTo(s: State, d: string): void {
  const f = forgetFactor(diffDays(d, s.last));
  if (f === 1) return;
  s.theta = THETA_START + (s.theta - THETA_START) * f;
  s.n *= f;
}

/** Wynik zadania 0..1: częściowe punkty i podpowiedzi. */
export function scoreOf(r: Pick<ResultEvent, 'pts' | 'max' | 'hints'>): number {
  const x = r.max > 0 ? clamp(r.pts / r.max, 0, 1) : 0;
  return x * (1 - 0.2 * Math.min(3, r.hints ?? 0));
}

/** Szansa na rozwiązanie przy poziomie θ i trudności b. */
export function expected(theta: number, b: number, closed: boolean): number {
  const p = sigmoid(theta - b);
  return closed ? GUESS + (1 - GUESS) * p : p;
}

export interface RatingOptions {
  /** dzień, na który liczę poziom (zapominanie do tej daty) */
  today: string;
  /** pomijam wyniki sprzed tej daty; domyślnie SKILLS_SINCE */
  since?: string | null;
  /** zamiennik danych zadań (testy) */
  info?: (taskId: string) => TaskInfo | null;
}

export function skillRatings(results: ResultEvent[], opts: RatingOptions): Record<string, SkillRating> {
  const since = opts.since === undefined ? SKILLS_SINCE : opts.since;
  const info = opts.info ?? taskInfo;
  const state = new Map<string, State>();
  const seen = new Map<string, string>();
  const list = results.filter((r) => r.subj.startsWith('mat') && r.max > 0 && (!since || r.d >= since) && r.d <= opts.today).sort((a, b) => a.at - b.at);
  for (const r of list) {
    const t = info(r.task);
    if (!t || !t.skills.length) continue;
    const ss = t.skills.map((id) => {
      let s = state.get(id);
      if (!s) state.set(id, (s = { theta: THETA_START, n: 0, attempts: 0, last: r.d }));
      decayTo(s, r.d);
      return s;
    });
    const theta = ss.reduce((a, s) => a + s.theta, 0) / ss.length;
    const closed = !!r.choice && Object.keys(r.choice).length > 0;
    const err = scoreOf(r) - expected(theta, t.b, closed);
    const prev = seen.get(r.task);
    const repeat = prev != null && diffDays(r.d, prev) <= REPEAT_DAYS ? 0.5 : 1;
    seen.set(r.task, r.d);
    const w = Math.min(2, Math.sqrt(r.max)) * repeat * gradeWeight(r);
    const split = Math.sqrt(ss.length);
    for (const s of ss) {
      const k = K_MIN + (K_MAX - K_MIN) / (1 + s.n / K_HALF);
      s.theta = clamp(s.theta + (k * w * err) / split, -THETA_LIMIT, THETA_LIMIT);
      s.n += w / split;
      s.attempts++;
      s.last = r.d;
    }
  }
  const out: Record<string, SkillRating> = {};
  for (const [id, s] of state) {
    decayTo(s, opts.today);
    out[id] = { skillId: id, theta: s.theta, value: sigmoid(s.theta), evidence: s.n, confidence: s.n / (s.n + CONF_K), attempts: s.attempts, last: s.last };
  }
  return out;
}

export interface TopicSkillMastery {
  /** 0..1 albo null, gdy brak danych */
  value: number | null;
  confidence: number;
  /** umiejętności z danymi / wszystkie w dziale */
  covered: number;
  total: number;
}

/**
 * Poziom działu ze średniej jego umiejętności. Umiejętności bez danych liczą się jako
 * poziom startowy z małą wagą, więc dział nie dostaje 90% po jednej umiejętności.
 */
export function topicFromSkills(ratings: Record<string, SkillRating>, topicId: string, level: 'P' | 'R' = 'R'): TopicSkillMastery {
  const skills = MATH_SKILLS.filter((s) => s.topic === topicId && (level === 'R' || s.levels !== 'R'));
  let num = 0;
  let den = 0;
  let conf = 0;
  let covered = 0;
  for (const s of skills) {
    const r = ratings[s.id];
    const w = 0.5 + (r?.confidence ?? 0);
    num += w * (r ? r.value : sigmoid(THETA_START));
    den += w;
    if (r) {
      covered++;
      conf += r.confidence;
    }
  }
  return { value: covered ? num / den : null, confidence: skills.length ? conf / skills.length : 0, covered, total: skills.length };
}

/**
 * Jedna ocena działu w matematyce: wynik z zadań (mastery) i poziom z umiejętności (Elo)
 * ważone pewnością. Bez danych o umiejętnościach zostaje sam wynik z zadań.
 */
export function blendTopicMastery<T extends { value: number | null; confidence?: number }>(m: T | undefined, skill: TopicSkillMastery): T | undefined {
  if (!skill.covered || skill.value == null) return m;
  const sw = Math.max(0.1, skill.confidence) * (skill.covered / Math.max(1, skill.total));
  if (!m || m.value == null) return { ...(m ?? ({ results: 0 } as unknown as T)), value: skill.value, confidence: sw };
  const mw = Math.max(0.1, m.confidence ?? 0.3);
  return { ...m, value: (m.value * mw + skill.value * sw) / (mw + sw), confidence: Math.min(1, Math.max(mw, sw)) };
}

// ---------- poziom do pokazania i do planu ----------

/** Odniesienie: typowe zadanie z podstawy (0) albo z rozszerzenia (1). */
export const LEVEL_REF = { P: 0, R: 1 } as const;

/** Szansa na typowe zadanie danego poziomu, 0..1. */
export function levelValue(r: SkillRating, level: 'P' | 'R'): number {
  return sigmoid(r.theta - LEVEL_REF[level]);
}

export type SkillWord = 'Niesprawdzona' | 'Słabo' | 'Ćwiczona' | 'Dobrze' | 'Opanowana';

export interface SkillView {
  word: SkillWord;
  /** 0..1 albo null bez danych */
  value: number | null;
  /** mało danych: słowo jest wstępne */
  unsure: boolean;
  /** dawno ćwiczona (zaczyna się zapominanie) */
  stale: boolean;
}

export function skillView(r: SkillRating | undefined, level: 'P' | 'R', today: string): SkillView {
  if (!r) return { word: 'Niesprawdzona', value: null, unsure: true, stale: false };
  const v = levelValue(r, level);
  const word: SkillWord = v < 0.45 ? 'Słabo' : v < 0.7 ? 'Ćwiczona' : v < 0.85 || r.confidence < 0.6 ? 'Dobrze' : 'Opanowana';
  return { word, value: v, unsure: r.confidence < 0.35, stale: diffDays(today, r.last) > GRACE_DAYS };
}

/** Potrzeba ćwiczenia umiejętności bez danych (planer chce ją sprawdzić). */
export const UNTESTED_NEED = 0.6;
/** Od tej potrzeby umiejętność jest słaba. */
export const WEAK_NEED = 0.5;

/**
 * Potrzeba ćwiczenia 0..1 dla umiejętności z danymi: 1 − poziom, a przy małej pewności
 * bliżej środka (0,5), żeby jeden pechowy wynik nie przestawiał całego planu.
 */
export function skillNeedMap(ratings: Record<string, SkillRating>, level: 'P' | 'R'): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, r] of Object.entries(ratings)) out[id] = r.confidence * (1 - levelValue(r, level)) + (1 - r.confidence) * 0.5;
  return out;
}
