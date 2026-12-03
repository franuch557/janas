// Poprawki algorytmów z 2026-12-03: samoocena, zapominanie zależne od powtórek, kalibracja prognozy.
import { describe, expect, it } from 'vitest';
import type { ResultEvent } from '../src/model';
import { topicMastery } from '../src/logic/mastery';
import { blendTopicMastery, skillRatings, type TaskInfo } from '../src/logic/skillRating';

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

describe('jedna ocena działu w matematyce', () => {
  const skill = (value: number | null, covered: number, total = 4, confidence = 0.6) => ({ value, covered, total, confidence });
  it('bez danych o umiejętnościach zostaje wynik z zadań', () => {
    const m = { value: 0.4, results: 3, confidence: 0.5 };
    expect(blendTopicMastery(m, skill(null, 0))).toBe(m);
  });
  it('dane o umiejętnościach przesuwają ocenę w ich stronę', () => {
    const b = blendTopicMastery({ value: 0.4, results: 3, confidence: 0.5 }, skill(0.8, 4))!;
    expect(b.value!).toBeGreaterThan(0.5);
    expect(b.value!).toBeLessThan(0.8);
  });
  it('sam poziom z umiejętności, gdy nie ma wyniku z zadań', () => {
    const b = blendTopicMastery(undefined, skill(0.7, 2))!;
    expect(b.value).toBeCloseTo(0.7);
  });
});
