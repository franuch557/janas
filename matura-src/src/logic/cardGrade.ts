// Automatyczna ocena odpowiedzi na fiszkę: zamiast samooceny „Nie umiem / Trudne /
// Dobrze / Łatwe” aplikacja porównuje wpisaną odpowiedź z tyłem karty i bierze
// pod uwagę czas odpowiedzi.
// Krótkie odpowiedzi (słowo, data, wzór): podobieństwo znaków (odległość
// Levenshteina) bez wielkości liter, polskich znaków i interpunkcji, więc
// literówka daje „Trudne”, a nie „Nie umiem”.
// Długie odpowiedzi (definicja, opis): ile słów kluczowych z tyłu karty pojawia się
// w odpowiedzi (porównanie po początkach słów, żeby odmiana nie przeszkadzała).

import type { Grade } from './flashcards';

export interface CardVerdict {
  grade: Grade;
  /** 0–1: jak bardzo odpowiedź pasuje do tyłu karty. */
  score: number;
  /** Krótki opis dla ucznia. */
  label: string;
  kind: 'dobrze' | 'prawie' | 'źle';
}

const STOP = new Set(['oraz', 'albo', 'lub', 'jest', 'są', 'się', 'który', 'która', 'które', 'przez', 'jako', 'jego', 'jej', 'ich', 'tego', 'tym', 'tak', 'nie', 'czy', 'dla', 'pod', 'nad', 'przy', 'bez', 'może', 'być', 'that', 'the', 'and', 'with', 'from', 'this', 'have']);

/** Małe litery, bez polskich znaków, LaTeX-a i interpunkcji. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/\\[a-z]+/g, ' ')
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9+\-*/=^<>%,. ]+/g, ' ')
    .replace(/[,.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Podobieństwo dwóch krótkich napisów, 0–1. */
export function similarity(a: string, b: string): number {
  const x = normalize(a);
  const y = normalize(b);
  if (!x || !y) return 0;
  return 1 - levenshtein(x, y) / Math.max(x.length, y.length);
}

const stem = (w: string) => w.slice(0, Math.min(w.length, 5));

function keywords(s: string): string[] {
  return [...new Set(normalize(s).split(' ').filter((w) => w.length >= 4 && !STOP.has(w)).map(stem))];
}

/** Jaka część słów kluczowych tyłu karty jest w odpowiedzi, 0–1. */
export function keywordScore(answer: string, back: string): number {
  const keys = keywords(back);
  if (!keys.length) return similarity(answer, back);
  const got = new Set(normalize(answer).split(' ').map(stem));
  // drobna literówka w słowie też się liczy
  const hit = keys.filter((k) => got.has(k) || [...got].some((g) => g.length >= 4 && levenshtein(g, k) <= 1)).length;
  return hit / keys.length;
}

/** Warianty poprawnej odpowiedzi: „kot; kotek”, „1410 / 1411”. */
function variants(back: string): string[] {
  const first = back.split('\n')[0];
  const parts = first.split(/\s*[;|/]\s*|\s+lub\s+|\s+albo\s+/).filter(Boolean);
  return [...new Set([first, ...parts])];
}

/** Czy tył karty jest „krótki” (słowo, data, wzór), czy opisowy. */
export function isShort(back: string): boolean {
  return normalize(back.split('\n')[0]).split(' ').filter(Boolean).length <= 4;
}

/**
 * Ocena odpowiedzi. `seconds` to czas od pokazania karty do „Sprawdź”;
 * szybka i bezbłędna odpowiedź oznacza, że karta jest łatwa.
 */
export function gradeAnswer(answer: string, back: string, seconds: number): CardVerdict {
  if (!normalize(answer)) return { grade: 'again', score: 0, label: 'Bez odpowiedzi', kind: 'źle' };
  const short = isShort(back);
  const score = short ? Math.max(...variants(back).map((v) => similarity(answer, v))) : Math.max(keywordScore(answer, back), similarity(answer, back));
  const words = normalize(back).split(' ').length;
  const quick = seconds <= 6 + words * 1.5;
  const [good, almost] = short ? [0.9, 0.7] : [0.75, 0.45];
  if (score >= good) return quick && score >= 0.99 ? { grade: 'easy', score, label: 'Dobrze i szybko', kind: 'dobrze' } : { grade: 'good', score, label: 'Dobrze', kind: 'dobrze' };
  if (score >= almost) return { grade: 'hard', score, label: short ? 'Prawie: drobny błąd' : 'Częściowo: brakuje części odpowiedzi', kind: 'prawie' };
  return { grade: 'again', score, label: 'Źle', kind: 'źle' };
}
