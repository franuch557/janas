import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { FORMULA_QS } from '../src/data/wzoryCwiczenie';

const maths = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);

describe('ćwiczenie z kartą wzorów', () => {
  it('każde pytanie ma 4 różne odpowiedzi i poprawny indeks', () => {
    expect(new Set(FORMULA_QS.map((q) => q.id)).size).toBe(FORMULA_QS.length);
    for (const q of FORMULA_QS) {
      expect(q.options, q.id).toHaveLength(4);
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.ok, q.id).toBeGreaterThanOrEqual(0);
      expect(q.ok, q.id).toBeLessThan(4);
    }
  });
  it('wszystkie wzory dają się złożyć w KaTeX', () => {
    for (const q of FORMULA_QS)
      for (const t of [q.prompt, q.why, ...q.options])
        for (const m of maths(t)) expect(() => katex.renderToString(m, { throwOnError: true }), `${q.id}: ${m}`).not.toThrow();
  });
});
