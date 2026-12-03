// Poziomy opanowania tematu: nowy → poznany → ćwiczony → opanowany.
//
// Algorytm (levelInfo):
// - biegłość: wynik tematu z mastery.ts (poprawka na zgadywanie, podpowiedzi, zapominanie,
//   ostrożny start) i pewność oceny (ile punktów za nią stoi),
// - utrwalenie: co najmniej dwa dobre wyniki (≥ 80%) w różne dni, w odstępie ≥ 3 dni, w ostatnich
//   60 dniach – to dowód, że wiedza zostaje w pamięci, a nie tylko „świeżo po ćwiczeniu”,
// - sprawdzian mieszany: zadanie z tematu wśród innych działów (trzeba samemu rozpoznać metodę);
//   bezbłędny potwierdza poziom, błąd cofa do „poznany”,
// - zapominanie: po 40 dniach bez ćwiczenia poziom spada o jeden i temat jest „do odświeżenia”;
//   każda udana powtórka (co ≥ 3 dni) wydłuża ten czas ×1,5 (40 → 60 → 90 → 133 dni),
// - dla każdego tematu: co zrobić, żeby wejść poziom wyżej.

import type { ResultEvent, SubjectId } from '../model';
import { diffDays } from './dates';
import { HALF_LIFE_BASE, topicHalfLife } from './mastery';

export type Level = 'nowy' | 'poznany' | 'ćwiczony' | 'opanowany';
export const LEVELS: Level[] = ['nowy', 'poznany', 'ćwiczony', 'opanowany'];

export interface LevelInfo {
  level: Level;
  /** temat dawno niećwiczony (poziom obniżony o jeden) */
  stale: boolean;
  /** co zrobić, żeby wejść wyżej */
  next: string;
  /** pewność oceny 0..1 */
  confidence: number;
  results: number;
  retained: boolean;
}

const STALE_DAYS = 40;

export function levelInfo(results: ResultEvent[], subj: SubjectId, topic: string, mastery: number | null, today: string, confidence?: number): LevelInfo {
  const mine = results.filter((r) => r.subj === subj && r.topics.includes(topic) && r.max > 0 && diffDays(today, r.d) >= 0).sort((a, b) => a.at - b.at);
  const n = mine.length;
  if (!n) return { level: 'nowy', stale: false, next: 'Zacznij od lekcji teorii i 2–3 zadań z tego działu.', confidence: 0, results: 0, retained: false };
  const pts = mine.slice(-8).reduce((a, r) => a + r.max / r.topics.length, 0);
  const conf = confidence ?? pts / (pts + 3);
  const est = mastery ?? 0;
  // utrwalenie: dobre wyniki w różne dni z odstępem ≥ 3 dni
  // okno 60 dni liczę od ostatniego ćwiczenia (zapominanie po przerwie obsługuje „stale” niżej)
  const lastD = mine[mine.length - 1].d;
  const good = mine.filter((r) => r.pts / r.max >= 0.8 && diffDays(lastD, r.d) <= 60 && !(r.hints ?? 0)).map((r) => r.d);
  const days = [...new Set(good)].sort();
  const retained = days.length >= 2 && diffDays(days[days.length - 1], days[0]) >= 3;
  const quiz = mine.filter((r) => r.src === 'sprawdzian' && diffDays(today, r.d) <= 45);
  const lastQuiz = quiz[quiz.length - 1];
  const quizFail = !!lastQuiz && lastQuiz.pts < lastQuiz.max;
  const quizOk = !!lastQuiz && lastQuiz.pts === lastQuiz.max;

  let level: Level;
  if (quizFail) level = 'poznany';
  else if (est >= 0.75 && conf >= 0.5 && (quizOk || retained)) level = 'opanowany';
  else if (est >= 0.55 && n >= 3 && conf >= 0.35) level = 'ćwiczony';
  else level = 'poznany';

  const last = mine[mine.length - 1].d;
  const staleAfter = Math.round((STALE_DAYS * topicHalfLife(mine)) / HALF_LIFE_BASE);
  const stale = diffDays(today, last) > staleAfter;
  if (stale) level = level === 'opanowany' ? 'ćwiczony' : level === 'ćwiczony' ? 'poznany' : level;

  let next: string;
  if (stale) next = `Ostatnio ${diffDays(today, last)} dni temu: rozwiąż 1–2 zadania, żeby odświeżyć.`;
  else if (quizFail) next = 'Błąd w sprawdzianie mieszanym: popraw zadanie i rozwiąż 2 podobne.';
  else if (level === 'poznany')
    next = n < 3 ? `Rozwiąż jeszcze ${3 - n} ${3 - n === 1 ? 'zadanie' : 'zadania'} z tego działu.` : `Średnio ${Math.round(est * 100)}%: ćwicz, aż dojdziesz do 55% (pomaga poprawka „do skutku”).`;
  else if (level === 'ćwiczony')
    next = est < 0.75 ? `Podnieś wynik do 75% (teraz ${Math.round(est * 100)}%).` : retained || quizOk ? 'Jeszcze kilka zadań, żeby ocena była pewna.' : 'Wróć do działu za 3+ dni albo zrób sprawdzian mieszany bez błędu.';
  else next = 'Opanowany. Powtórka za kilka tygodni, żeby nie zapomnieć.';
  return { level, stale, next, confidence: conf, results: n, retained };
}

export function topicLevel(results: ResultEvent[], subj: SubjectId, topic: string, mastery: number | null, today: string): Level {
  return levelInfo(results, subj, topic, mastery, today).level;
}

/** Czy w tym tygodniu był już sprawdzian mieszany. */
export function quizThisWeek(results: ResultEvent[], weekStartDate: string): boolean {
  return results.some((r) => r.src === 'sprawdzian' && r.d >= weekStartDate);
}

/** Zeszyt błędów: ostatni wynik każdego zadania poniżej maksimum, którego potem nie poprawiono. */
export function mistakes(results: ResultEvent[], known?: { has(id: string): boolean }): ResultEvent[] {
  const last = new Map<string, ResultEvent>();
  for (const r of [...results].sort((a, b) => a.at - b.at)) {
    if (r.max <= 0) continue;
    const key = r.task.startsWith('gen-') ? `gen:${r.subj}:${r.topics[0]}` : r.task;
    last.set(key, r);
  }
  return [...last.values()].filter((r) => r.pts < r.max && (!known || r.task.startsWith('gen-') || known.has(r.task))).sort((a, b) => b.at - a.at);
}
