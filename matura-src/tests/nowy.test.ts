import { describe, expect, it } from 'vitest';
import { hrefOf, parseHash } from '../src/ui/router';
import { pickTasks, weakestTopic } from '../src/views/nowy/pick';

const task = (id: string, o: object = {}) => ({ id, essay: null, topics: ['a'], ...o }) as never;

describe('new look', () => {
  it('addresses survive a round trip', () => {
    for (const h of ['#nowy', '#nowy-cwicz', '#nowy-cwicz-mat-r', '#nowy-dzialy-pol-p', '#nowy-plan', '#nowy-postep']) expect(hrefOf(parseHash(h))).toBe(h);
    expect(parseHash('#nowy-xyz')).toEqual({ name: 'nowy', tab: 'dzis', subject: null });
  });
  it('picks unsolved tasks first and never essays', () => {
    const set = pickTasks([task('z1'), task('z2'), task('n1'), task('e', { essay: {} })], (id) => id.startsWith('z'), 2);
    expect(set[0].id).toBe('n1');
    expect(set.map((t) => t.id)).not.toContain('e');
    expect(set).toHaveLength(2);
  });
  it('finds the weakest topic that has tasks, only in enabled subjects', () => {
    const m = (v: number | null) => ({ value: v });
    const e = {};
    const d = {
      mastery: { 'mat-p': { a: m(0.5), b: m(0.1), c: m(null) }, 'mat-r': { a: m(0) }, 'pol-p': e, 'ang-p': e },
      weights: { 'mat-p': { a: 1, b: 1, c: 1 }, 'mat-r': { a: 1 }, 'pol-p': e, 'ang-p': e },
      available: { 'mat-p': [task('1')], 'mat-r': [task('2')], 'pol-p': [], 'ang-p': [] },
    } as never;
    expect(weakestTopic(d, { 'mat-p': true, 'mat-r': false, 'pol-p': true, 'ang-p': true })).toEqual({ subject: 'mat-p', topic: 'a' });
  });
});
