// Poprawki algorytmów z 2026-12-03: samoocena, zapominanie zależne od powtórek, kalibracja prognozy.
import { describe, expect, it } from 'vitest';
import type { ResultEvent } from '../src/model';
import { topicMastery } from '../src/logic/mastery';
import { skillRatings, type TaskInfo } from '../src/logic/skillRating';

let at = 0;
function ev(task: string, pts: number, max: number, d = '2027-01-10', extra: Partial<ResultEvent> = {}): ResultEvent {
  at++;
  return { id: `w${at}`, k: 'w', at, d, task, subj: 'mat-p', topics: ['potegi'], pts, max, sec: 60, src: 'zadanie', ...extra };
}

describe('samoocena waży mniej', () => {
  it('pełne punkty z samooceny podnoszą biegłość mniej niż z klucza', () => {
    const self = topicMastery([ev('a', 4, 4, '2027-01-10', { by: 'samoocena' })], 'mat-p', 'potegi').value!;
    const key = topicMastery([ev('a', 4, 4, '2027-01-10', { by: 'automat' })], 'mat-p', 'potegi').value!;
    expect(self).toBeLessThan(key);
    expect(self).toBeGreaterThan(0.4);
  });

  it('samoocena słabiej przesuwa poziom umiejętności', () => {
    const info = (): TaskInfo => ({ skills: ['pierwiastki'], b: 0 });
    const th = (by: ResultEvent['by']) => skillRatings([ev('m', 3, 3, '2027-01-10', { by })], { today: '2027-01-10', since: null, info }).pierwiastki.theta;
    expect(th('samoocena')).toBeLessThan(th('claude'));
    expect(th('samoocena')).toBeGreaterThan(0);
  });
});
