import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { generateQuiz } from '../src/logic/bookQuizGen';

const dir = 'data/lektury/';
const books = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(dir + f, 'utf8'))).filter((j) => j.sekcje);
const idx = JSON.parse(readFileSync(dir + 'index.json', 'utf8'));
const list = (idx.lektury ?? idx).map((e: { id: string; tytul: string; epoka?: string; gatunek?: string }) => ({ entry: { id: e.id, tytul: e.tytul, epoka: e.epoka ?? '', gatunek: e.gatunek ?? '', autor: (e as { autor?: string }).autor ?? '' }, book: books.find((b) => b.id === e.id) ?? null }));

describe('quizy do lektur z opracowań', () => {
  const quizzes = list.filter((x: { book: unknown }) => x.book).map((x: (typeof list)[number]) => ({ id: x.entry.id, q: generateQuiz(x.entry, x.book, list) }));
  it('pytania mają 4 różne odpowiedzi i jedną poprawną', () => {
    for (const { id, q } of quizzes)
      for (const i of q) {
        expect(i.options, `${id}: ${i.q}`).toHaveLength(4);
        expect(new Set(i.options).size, `${id}: ${i.q}`).toBe(4);
        expect(i.options[i.ok], `${id}: ${i.q}`).toBe(i.a);
      }
  });
  it('pytanie „kto to jest” nie zdradza imienia', () => {
    for (const { id, q } of quizzes) for (const i of q.filter((x: { q: string }) => x.q.startsWith("Kto to jest")) as { q: string; a: string }[]) expect(i.q.toLowerCase(), id).not.toContain(i.a.toLowerCase());
  });
  it('większość lektur ma co najmniej 6 pytań', () => {
    const ok = quizzes.filter((x: { q: unknown[] }) => x.q.length >= 6).length;
    expect(ok / quizzes.length).toBeGreaterThan(0.7);
  });
  it('ta sama lektura daje te same pytania (powtórki odwołują się do numerów)', () => {
    const x = list.find((y: { entry: { id: string } }) => y.entry.id === 'lalka')!;
    expect(generateQuiz(x.entry, x.book, list).map((i) => i.q)).toEqual(generateQuiz(x.entry, x.book, list).map((i) => i.q));
  });
});
