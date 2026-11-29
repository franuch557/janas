import { describe, expect, it } from 'vitest';
import { missedTasks } from '../src/logic/planHistory';

describe('zaległe zadania z historii planu', () => {
  it('bierze zadania z ostatnich 7 dni bez wyniku, najstarszy dzień wygrywa', () => {
    const h = { '2027-01-01': ['stare'], '2027-01-08': ['a', 'b'], '2027-01-09': ['a', 'c'], '2027-01-10': ['dzis'] };
    const res = [{ task: 'b', d: '2027-01-08' }, { task: 'c', d: '2027-01-08' }];
    expect(missedTasks(h, '2027-01-10', res)).toEqual([
      { id: 'a', date: '2027-01-08' },
      { id: 'c', date: '2027-01-09' },
    ]);
  });
});
