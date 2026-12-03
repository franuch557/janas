import { describe, expect, it } from 'vitest';
import { bestStreak, milestones, weekGoalMinutes } from '../src/logic/milestones';
import { byLostPoints, bySlowness, topicLosses } from '../src/logic/losses';
import { weakTopics } from '../src/logic/weekly';
import { motifsForTopic, buildMotifs } from '../src/logic/motifs';
import { planChecks, planToText, EMPTY_PLAN } from '../src/views/essayPlan';
import type { ResultEvent } from '../src/model';

const res = (p: Partial<ResultEvent>): ResultEvent => ({ id: Math.random().toString(36), k: 'w', at: 1, d: '2026-11-25', task: 't', subj: 'mat-p', topics: ['potegi'], pts: 0, max: 1, sec: 60, src: 'zadanie', ...p });

describe('kamienie milowe', () => {
  it('najdłuższa seria liczy dni z rzędu', () => {
    expect(bestStreak(new Set(['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05']))).toBe(3);
  });
  it('próg zadań jest zdobyty po 10 różnych zadaniach', () => {
    const results = Array.from({ length: 10 }, (_, i) => res({ task: `t${i}` }));
    const m = milestones({ active: { results, sessions: [], ticks: [] } as never, days: new Set(), today: '2026-11-29', cardReviews: 0, epochs: [] });
    expect(m.find((x) => x.id === 'zad-10')?.done).toBe(true);
    expect(m.find((x) => x.id === 'zad-50')?.detail).toBe('10 z 50');
  });
  it('cel tygodniowy: własny albo suma dni', () => {
    expect(weekGoalMinutes([60, 30, 30, 30, 30, 30, 60], null)).toBe(270);
    expect(weekGoalMinutes([60, 30, 30, 30, 30, 30, 60], 300)).toBe(300);
  });
});

describe('słabe tematy i straty', () => {
  it('słaby temat tygodnia ma co najmniej 2 zadania poniżej 70%', () => {
    const r = [res({ d: '2026-11-24' }), res({ d: '2026-11-25', pts: 1 }), res({ d: '2026-11-25', topics: ['ciagi'], pts: 1 })];
    expect(weakTopics(r, '2026-11-23').map((x) => x.topic)).toEqual(['potegi']);
  });
  it('utracone punkty i powolne tematy', () => {
    const minutes = () => 2;
    const r = [res({ task: 'a', sec: 600 }), res({ task: 'b', sec: 600 }), res({ task: 'c', topics: ['ciagi'], pts: 1, sec: 60 })];
    const l = topicLosses(r, 'mat-p', '2026-11-29', minutes);
    expect(byLostPoints(l)[0].topic).toBe('potegi');
    expect(bySlowness(l).map((x) => x.topic)).toEqual(['potegi']);
  });
});

describe('plan wypracowania', () => {
  it('lista CKE i szkielet tekstu', () => {
    expect(planChecks(EMPTY_PLAN).every((c) => !c.ok)).toBe(true);
    const p = { ...EMPTY_PLAN, teza: 'Bunt bywa konieczny, ale zawsze ma swoją cenę.', lektura: 'Antygona', lekturaArg: 'Antygona grzebie brata wbrew zakazowi Kreona i płaci za to życiem.' };
    const c = planChecks(p);
    expect(c[0].ok && c[1].ok).toBe(true);
    expect(planToText(p)).toContain('Antygona: Antygona grzebie');
  });
  it('motyw z tematu kieruje do lektur', () => {
    const books = [{ id: 'antygona', sekcje: [{ tytul: 'Motywy literackie', bloki: [{ typ: 'punkt', etykieta: 'Bunt', tekst: 'sprzeciw wobec władzy.' }] }] }];
    const m = buildMotifs([{ id: 'antygona', tytul: 'Antygona', autor: 'Sofokles', epoka: 'Antyk' }], (id) => books.find((b) => b.id === id) ?? null);
    expect(motifsForTopic('Bunt i jego konsekwencje dla człowieka.', m)[0].uses[0].title).toBe('Antygona');
  });
});

import { masteryMap } from '../src/logic/mastery';
describe('biegłość po diagnozie', () => {
  it('jedno trafione zadanie zamknięte nie daje 100%', () => {
    const r = [res({ task: 'a', topics: ['potegi'], pts: 1, max: 1, choice: { '1': 'A' } }), res({ task: 'b', topics: ['ciagi'], pts: 0, max: 1, choice: { '1': 'B' } })];
    const m = masteryMap(r, 'mat-p', ['potegi', 'ciagi', 'logarytmy']);
    expect(m.potegi.value!).toBeLessThan(0.7);
    expect(m.potegi.value!).toBeGreaterThan(m.ciagi.value!);
    expect(m.logarytmy.value).toBeNull();
  });
  it('wiele dobrych wyników daje wysoką biegłość', () => {
    const r = Array.from({ length: 8 }, (_, i) => res({ task: `t${i}`, pts: 2, max: 2 }));
    expect(masteryMap(r, 'mat-p', ['potegi']).potegi.value!).toBeGreaterThan(0.8);
  });
});

import { levelInfo } from '../src/logic/levels';
describe('poziom działu', () => {
  const r = (d: string, pts = 2, max = 2, extra: Partial<ResultEvent> = {}) => res({ d, pts, max, at: Date.parse(d), task: d + Math.random(), ...extra });
  it('opanowany wymaga utrwalenia w różne dni', () => {
    const sameDay = [r('2026-11-20'), r('2026-11-20'), r('2026-11-20'), r('2026-11-20')];
    expect(levelInfo(sameDay, 'mat-p', 'potegi', 0.9, '2026-11-25').level).toBe('ćwiczony');
    const spaced = [r('2026-11-10'), r('2026-11-12'), r('2026-11-15'), r('2026-11-20')];
    expect(levelInfo(spaced, 'mat-p', 'potegi', 0.9, '2026-11-25').level).toBe('opanowany');
  });
  it('po długiej przerwie poziom spada i trzeba odświeżyć (1 powtórka: po 60 dniach)', () => {
    const spaced = [r('2026-09-01'), r('2026-09-01'), r('2026-09-04'), r('2026-09-04')];
    const i = levelInfo(spaced, 'mat-p', 'potegi', 0.9, '2026-11-25');
    expect(i.stale).toBe(true);
    expect(i.level).toBe('ćwiczony');
    expect(i.next).toMatch(/odświeżyć/);
  });
  it('błąd w sprawdzianie mieszanym cofa do poznany', () => {
    const spaced = [r('2026-11-10'), r('2026-11-15'), r('2026-11-20'), r('2026-11-22', 0, 1, { src: 'sprawdzian' })];
    expect(levelInfo(spaced, 'mat-p', 'potegi', 0.8, '2026-11-25').level).toBe('poznany');
  });
});
