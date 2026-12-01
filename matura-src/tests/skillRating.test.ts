import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ResultEvent } from '../src/model';
import { normalizeExams } from '../src/logic/cke';
import { MATH_SKILLS } from '../src/data/skills';
import { MATH_TOPICS } from '../src/data/taxonomy';
import { forgetFactor, priorDifficulty, skillNeedMap, skillView, setSkillTasks, skillRatings, taskInfo, topicFromSkills, type TaskInfo } from '../src/logic/skillRating';
import { addDays } from '../src/logic/dates';

const TASKS: Record<string, TaskInfo> = {
  easy: { skills: ['pierwiastki'], b: -1.5 },
  easy2: { skills: ['pierwiastki'], b: -1.5 },
  hard: { skills: ['pierwiastki'], b: 1.5 },
  hard2: { skills: ['pierwiastki'], b: 1.5 },
  mid: { skills: ['pierwiastki'], b: 0 },
  two: { skills: ['pierwiastki', 'potegi-dzialania'], b: 0 },
};
const info = (id: string) => TASKS[id.replace(/#.*/, '')] ?? null;

let at = 0;
function ev(task: string, pts: number, max: number, d = '2027-01-10', extra: Partial<ResultEvent> = {}): ResultEvent {
  at++;
  return { id: `w${at}`, k: 'w', at, d, task, subj: 'mat-p', topics: ['potegi'], pts, max, sec: 60, src: 'zadanie', ...extra };
}
const rate = (rs: ResultEvent[], today = '2027-01-10') => skillRatings(rs, { today, since: null, info });
const theta = (rs: ResultEvent[], today?: string) => rate(rs, today).pierwiastki?.theta ?? 0;

describe('poziom umiejętności (Elo z trudnością zadań)', () => {
  it('trudne zadanie rozwiązane dobrze podnosi poziom bardziej niż łatwe', () => {
    expect(theta([ev('hard', 1, 1)])).toBeGreaterThan(theta([ev('easy', 1, 1)]));
  });

  it('pomyłka w łatwym zadaniu obniża poziom bardziej niż w trudnym', () => {
    expect(theta([ev('easy', 0, 1)])).toBeLessThan(theta([ev('hard', 0, 1)]));
  });

  it('częściowe punkty: 2 z 4 to mniej niż 4 z 4 i więcej niż 0 z 4', () => {
    const half = theta([ev('mid', 2, 4)]);
    expect(half).toBeLessThan(theta([ev('mid', 4, 4)]));
    expect(half).toBeGreaterThan(theta([ev('mid', 0, 4)]));
    // przy trudności 0 i poziomie startowym 0 oczekiwany wynik to 50%, więc 2 z 4 nic nie zmienia
    expect(Math.abs(half)).toBeLessThan(1e-9);
  });

  it('zgadywanie: trafione zamknięte zadanie daje mniej niż trafione otwarte', () => {
    const closed = theta([ev('mid', 1, 1, undefined, { choice: { '1': 'A' } })]);
    expect(closed).toBeLessThan(theta([ev('mid', 1, 1)]));
    expect(closed).toBeGreaterThan(0);
  });

  it('podpowiedzi obniżają wynik', () => {
    expect(theta([ev('mid', 1, 1, undefined, { hints: 2 })])).toBeLessThan(theta([ev('mid', 1, 1)]));
  });

  it('dużo dobrych wyników daje wysoki poziom i dużą pewność', () => {
    const rs = Array.from({ length: 12 }, (_, i) => ev(i % 2 ? 'hard' : 'hard2', 1, 1, addDays('2027-01-01', i)));
    const r = rate(rs, '2027-01-12').pierwiastki;
    expect(r.value).toBeGreaterThan(0.85);
    expect(r.confidence).toBeGreaterThanOrEqual(0.65);
    expect(r.attempts).toBe(12);
  });

  it('pierwsze zadania przesuwają poziom mocniej niż kolejne', () => {
    const rs = Array.from({ length: 10 }, (_, i) => ev(`mid#${i}`, 1, 1, addDays('2027-01-01', i)));
    const steps = rs.map((_, i) => theta(rs.slice(0, i + 1), '2027-01-10') - (i ? theta(rs.slice(0, i), '2027-01-10') : 0));
    expect(steps[0]).toBeGreaterThan(steps[9]);
  });

  it('to samo zadanie powtórzone szybko waży mniej', () => {
    const fresh = theta([ev('easy', 0, 1, '2027-01-01'), ev('easy2', 1, 1, '2027-01-02')], '2027-01-02');
    const same = theta([ev('easy', 0, 1, '2027-01-01'), ev('easy', 1, 1, '2027-01-02')], '2027-01-02');
    expect(same).toBeLessThan(fresh);
  });

  it('zadanie z dwiema umiejętnościami zmienia obie', () => {
    const r = rate([ev('two', 1, 1)]);
    expect(r.pierwiastki.theta).toBeGreaterThan(0);
    expect(r['potegi-dzialania'].theta).toBeGreaterThan(0);
    // ale każdą mniej niż zadanie z jedną umiejętnością
    expect(r.pierwiastki.theta).toBeLessThan(theta([ev('mid', 1, 1)]));
  });

  it('zapominanie: 3 tygodnie bez zmian, potem poziom i pewność powoli spadają', () => {
    expect(forgetFactor(21)).toBe(1);
    expect(forgetFactor(81)).toBeCloseTo(0.5);
    const rs = Array.from({ length: 6 }, (_, i) => ev('hard', 1, 1, addDays('2027-01-01', i)));
    const now = rate(rs, '2027-01-06').pierwiastki;
    const after3w = rate(rs, addDays('2027-01-06', 21)).pierwiastki;
    const after3m = rate(rs, addDays('2027-01-06', 90)).pierwiastki;
    expect(after3w.theta).toBeCloseTo(now.theta);
    expect(after3m.theta).toBeLessThan(now.theta);
    expect(after3m.theta).toBeGreaterThan(0);
    expect(after3m.confidence).toBeLessThan(now.confidence);
  });

  it('start od zera: wyniki sprzed daty startu i spoza matematyki się nie liczą', () => {
    const rs = [ev('hard', 1, 1, '2026-11-20'), ev('hard', 1, 1, '2027-01-02', { subj: 'pol-p' })];
    expect(skillRatings(rs, { today: '2027-01-10', since: '2026-12-02', info })).toEqual({});
  });

  it('dział liczy się ze średniej umiejętności, ostrożnie przy małej liczbie danych', () => {
    const rs = Array.from({ length: 8 }, (_, i) => ev('hard', 1, 1, addDays('2027-01-01', i)));
    const r = rate(rs);
    const topic = topicFromSkills(r, 'potegi', 'P');
    expect(topic.covered).toBe(1);
    expect(topic.value!).toBeGreaterThan(0.5);
    expect(topic.value!).toBeLessThan(r.pierwiastki.value);
    expect(topicFromSkills({}, 'potegi').value).toBeNull();
  });

  it('trudność: rozszerzenie, więcej punktów i dalsze zadania są trudniejsze', () => {
    const base = { level: 'podstawowy' as const, maxPoints: 1, closed: true, pos: 0 };
    expect(priorDifficulty({ ...base, level: 'rozszerzony' })).toBeGreaterThan(priorDifficulty(base));
    expect(priorDifficulty({ ...base, maxPoints: 4, closed: false })).toBeGreaterThan(priorDifficulty(base));
    expect(priorDifficulty({ ...base, pos: 1 })).toBeGreaterThan(priorDifficulty(base));
  });
});

describe('słowny poziom i potrzeba ćwiczenia', () => {
  const r = (theta: number, confidence: number, last = '2027-01-10') => ({ skillId: 'x', theta, value: 0, evidence: 0, confidence, attempts: 3, last });
  it('słowa według poziomu, rozszerzenie jest wymagające', () => {
    expect(skillView(undefined, 'P', '2027-01-10').word).toBe('Niesprawdzona');
    expect(skillView(r(-1, 0.8), 'P', '2027-01-10').word).toBe('Słabo');
    expect(skillView(r(2.5, 0.8), 'P', '2027-01-10').word).toBe('Opanowana');
    expect(skillView(r(2.5, 0.4), 'P', '2027-01-10').word).toBe('Dobrze');
    expect(skillView(r(1.2, 0.8), 'R', '2027-01-10').word).toBe('Ćwiczona');
    expect(skillView(r(1, 0.2), 'P', '2027-01-10').unsure).toBe(true);
    expect(skillView(r(1, 0.8, '2026-12-01'), 'P', '2027-01-10').stale).toBe(true);
  });
  it('słaba umiejętność ma większą potrzebę, mała pewność ciągnie do środka', () => {
    const n = skillNeedMap({ a: r(-1.5, 0.9), b: r(2, 0.9), c: r(-1.5, 0.1) }, 'P');
    expect(n.a).toBeGreaterThan(n.b);
    expect(n.c).toBeLessThan(n.a);
    expect(n.c).toBeGreaterThan(0.5);
  });
});

describe('umiejętności zadań CKE', () => {
  const exams = JSON.parse(readFileSync(join(__dirname, '../data/exams.json'), 'utf8'));
  const map = JSON.parse(readFileSync(join(__dirname, '../data/umiejetnosci-zadan.json'), 'utf8'));
  const list = normalizeExams(exams, map);

  it('każde zadanie z matematyki ma umiejętność i trudność', () => {
    setSkillTasks(list, map);
    const math = list.filter((e) => e.subjectId.startsWith('mat')).flatMap((e) => e.tasks);
    expect(math.length).toBeGreaterThan(1000);
    const missing = math.filter((t) => !taskInfo(t.id));
    expect(missing.map((t) => t.id)).toEqual([]);
  });

  it('działy zadań z matematyki pochodzą z umiejętności i istnieją w taksonomii', () => {
    const topics = new Set(MATH_TOPICS.map((t) => t.id));
    for (const s of MATH_SKILLS) expect(topics.has(s.topic), s.id).toBe(true);
    const used = new Set(list.filter((e) => e.subjectId.startsWith('mat')).flatMap((e) => e.tasks.flatMap((t) => t.topics)));
    expect(used.has('funkcje')).toBe(true);
    expect(used.has('statystyka')).toBe(true);
    for (const t of used) expect(topics.has(t), t).toBe(true);
  });

  it('zadania z generatorów mają umiejętność', () => {
    expect(taskInfo('gen-pitagoras-17')?.skills).toEqual(['trojkaty-pitagoras']);
    expect(taskInfo('gen-r-viete-3')!.b).toBeGreaterThan(taskInfo('gen-pitagoras-1')!.b);
  });
});
