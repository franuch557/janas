// Poprawki algorytmów z 2026-12-03: samoocena, zapominanie zależne od powtórek, kalibracja prognozy.
import { describe, expect, it } from 'vitest';
import type { ResultEvent, SessionEvent } from '../src/model';
import { forecast, forecastCalibration, masteryMap, topicHalfLife, topicMastery } from '../src/logic/mastery';
import { levelInfo } from '../src/logic/levels';
import { blendTopicMastery, easinessDifficulty, skillRatings, type TaskInfo } from '../src/logic/skillRating';
import latwosc from '../data/latwosc-cke.json';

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

describe('zapominanie zależne od powtórek', () => {
  const ok = (d: string, at: number): ResultEvent => ({ at, d, subj: "mat-p", topics: ["ciagi"], pts: 1, max: 1, by: "klucz" } as unknown as ResultEvent);
  it('bez powtórek 45 dni, każda udana powtórka co ≥ 3 dni ×1,5', () => {
    expect(topicHalfLife([ok('2026-10-01', 1)])).toBe(45);
    expect(topicHalfLife([ok('2026-10-01', 1), ok('2026-10-02', 2)])).toBe(45);
    expect(topicHalfLife([ok('2026-10-01', 1), ok('2026-10-05', 2)])).toBeCloseTo(67.5);
    expect(topicHalfLife([ok('2026-10-01', 1), ok('2026-10-05', 2), ok('2026-10-12', 3)])).toBeCloseTo(101.25);
  });
  it('powtarzany dział później dostaje „do odświeżenia”', () => {
    const once = [ok('2026-10-01', 1), ok('2026-10-01', 2), ok('2026-10-01', 3)];
    const reviewed = [ok('2026-09-20', 1), ok('2026-09-25', 2), ok('2026-10-01', 3)];
    expect(levelInfo(once, 'mat-p', 'ciagi', 0.8, '2026-11-20').stale).toBe(true);
    expect(levelInfo(reviewed, 'mat-p', 'ciagi', 0.8, '2026-11-20').stale).toBe(false);
  });
});

describe('prognoza sprawdzana arkuszami próbnymi', () => {
  const res = (d: string, at: number, pts: number): ResultEvent => ({ id: `r${at}`, k: 'r', at, d, subj: 'mat-p', topics: ['ciagi'], pts, max: 1, by: 'klucz' } as unknown as ResultEvent);
  const mock = (d: string, pct: number): SessionEvent => ({ id: `s${d}`, k: 's', at: 0, d, mode: 'arkusz', exam: null, part: null, subj: 'mat-p', pts: pct, max: 100, graded: 1, total: 1, sec: 0, perTopic: {}, session: d });
  const results = Array.from({ length: 12 }, (_, i) => res(`2026-10-${String(1 + i).padStart(2, '0')}`, i + 1, 1));
  it('porównuje prognozę sprzed arkusza z wynikiem', () => {
    const cal = forecastCalibration(results, [mock('2026-10-20', 40), mock('2026-11-05', 45)], 'mat-p', { ciagi: 1 });
    expect(cal?.n).toBe(2);
    expect(cal!.bias).toBeLessThan(-10);
    expect(cal!.mae).toBeGreaterThan(10);
  });
  it('duży błąd poszerza przedział', () => {
    const m = masteryMap(results, 'mat-p', ['ciagi']);
    const plain = forecast({ ciagi: 1 }, m, true);
    const wide = forecast({ ciagi: 1 }, m, true, { calibration: { n: 3, mae: 25, bias: -25 } });
    expect(wide.high! - wide.low!).toBeGreaterThan(plain.high! - plain.low!);
    expect(wide.parts?.widened).toBe(true);
    expect(forecast({ ciagi: 1 }, m, true, { calibration: { n: 1, mae: 25, bias: -25 } }).parts?.widened).toBe(false);
  });
});

describe('trudność z poziomu wykonania CKE', () => {
  it('łatwe zadanie ma ujemną trudność, trudne dodatnią', () => {
    expect(easinessDifficulty(85, 'podstawowy', false)).toBeLessThan(-1);
    expect(easinessDifficulty(30, 'podstawowy', false)).toBeGreaterThan(0.5);
  });
  it('zamknięte: poprawka na zgadywanie robi je trudniejszym niż otwarte o tym samym wyniku', () => {
    expect(easinessDifficulty(60, 'podstawowy', true)).toBeGreaterThan(easinessDifficulty(60, 'podstawowy', false));
  });
  it('rozszerzenie: ten sam odsetek to trudniejsze zadanie', () => {
    expect(easinessDifficulty(50, 'rozszerzony', false)).toBeCloseTo(0.5);
  });
  it('dane z pliku pokrywają majowe arkusze 2023-2026', () => {
    const keys = Object.keys(latwosc).filter((k) => k.startsWith('MMAP'));
    expect(keys.length).toBe(8);
    for (const k of keys) for (const v of Object.values((latwosc as unknown as Record<string, Record<string, number>>)[k])) expect(v).toBeGreaterThanOrEqual(0), expect(v).toBeLessThanOrEqual(100);
  });
});
