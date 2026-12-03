import { describe, expect, it } from 'vitest';
import { buildPlan, MIN_GAP, mockKey, phaseFor, suggestTasks, type PlanExam, type PlannerInput, type PlanTask } from '../src/logic/planner';
import { defaultStan, type SubjectId } from '../src/model';
import { diffDays, weekStart } from '../src/logic/dates';
import { planTask } from './helpers';

const TOPICS: Record<SubjectId, string[]> = {
  'mat-p': ['logarytmy', 'ciagi', 'planimetria'],
  'mat-r': ['logarytmy', 'pochodne', 'stereometria', 'ciagi'],
  'pol-p': ['pol-rozumienie', 'pol-jezyk', 'pol-historycznoliteracki'],
  'ang-p': ['ang-sluchanie', 'ang-czytanie', 'ang-srodki'],
};

function bank(perTopic = 6): PlanTask[] {
  return (Object.keys(TOPICS) as SubjectId[]).flatMap((s) => TOPICS[s].flatMap((t) => Array.from({ length: perTopic }, (_, i) => planTask(`${s}-${t}-${i}`, s, t))));
}

function prio(): PlannerInput['priorities'] {
  const out: PlannerInput['priorities'] = {};
  for (const s of Object.keys(TOPICS) as SubjectId[]) out[s] = Object.fromEntries(TOPICS[s].map((t, i) => [t, 1 / (i + 1)]));
  return out;
}

function exams(): PlanExam[] {
  const out: PlanExam[] = [];
  for (const y of [2023, 2024, 2025, 2026]) {
    out.push({ id: `MP-${y}`, subjectId: 'mat-p', year: y, parts: [{ id: null, minutes: 180 }] });
    out.push({ id: `MR-${y}`, subjectId: 'mat-r', year: y, parts: [{ id: null, minutes: 180 }] });
    out.push({ id: `PL-${y}`, subjectId: 'pol-p', year: y, parts: [{ id: 'A1', minutes: 100 }, { id: 'A2', minutes: 140 }] });
    out.push({ id: `EN-${y}`, subjectId: 'ang-p', year: y, parts: [{ id: null, minutes: 120 }] });
  }
  return out;
}

function input(over: Partial<PlannerInput> = {}): PlannerInput {
  const st = defaultStan('2026-11-23');
  return {
    today: '2026-11-23',
    until: '2026-12-31',
    enabled: st.enabled,
    dayMinutes: st.dayMinutes,
    lessons: [{ id: 'k1', subj: 'ang-p', weekday: 6, start: '15:15', minutes: 60 }],
    overrides: {},
    tasks: bank(),
    exams: exams(),
    srs: new Map(),
    mocksDone: new Set(),
    diagnosed: new Set(['mat-p', 'mat-r', 'pol-p', 'ang-p']),
    diagnosisMinutes: { 'mat-p': 30, 'mat-r': 30, 'pol-p': 30, 'ang-p': 30 },
    priorities: prio(),
    ...over,
  };
}

const taskItems = (days: ReturnType<typeof buildPlan>['days']) => days.flatMap((d) => d.items.filter((i) => i.taskId).map((i) => ({ date: d.date, id: i.taskId!, subj: i.subjectId })));

describe('wspólne fazy od pierwszego egzaminu', () => {
  it('kolejne fazy matematyki rozszerzonej (egzamin 11 maja, pierwszy egzamin 4 maja)', () => {
    const first = '2027-05-04';
    expect(phaseFor('2027-05-11', '2027-02-28', first)).toBe('nowe tematy');
    expect(phaseFor('2027-05-11', '2027-03-01', first)).toBe('powtórka');
    expect(phaseFor('2027-05-11', '2027-04-19', first)).toBe('powtórka');
    expect(phaseFor('2027-05-11', '2027-04-20', first)).toBe('arkusze');
    expect(phaseFor('2027-05-11', '2027-05-10')).toBe('przegląd');
    expect(phaseFor('2027-05-11', '2027-05-11')).toBe('po egzaminie');
  });
});

describe('plan', () => {
  it('domyślnie 45 min w dni powszednie i 90 min w weekend; korepetycje w sobotę osobno', () => {
    const { days } = buildPlan(input({ until: '2026-11-29' }));
    expect(days.find((d) => d.date === '2026-11-24')!.available).toBe(45);
    const sat = days.find((d) => d.date === '2026-11-28')!;
    expect(sat.available).toBe(90);
    expect(sat.items.some((i) => i.kind === 'korepetycje')).toBe(true);
  });

  it('korepetycje z matematyki: liczą się jako nauka, tego dnia mniej zadań z matematyki', () => {
    const until = '2027-01-31';
    const tue = (days: ReturnType<typeof buildPlan>['days']) => days.filter((d) => d.weekday === 2);
    const mat = (days: ReturnType<typeof buildPlan>['days']) => tue(days).flatMap((d) => d.items.filter((i) => i.taskId && i.subjectId === 'mat-p')).length;
    const without = buildPlan(input({ until, lessons: [] })).days;
    const withL = buildPlan(input({ until, lessons: [{ id: 'k2', subj: 'mat-p', weekday: 2, start: '16:00', minutes: 60 }] })).days;
    expect(tue(withL).every((d) => d.items.some((i) => i.kind === 'korepetycje' && i.subjectId === 'mat-p'))).toBe(true);
    expect(mat(withL)).toBeLessThan(mat(without));
  });

  it('ćwiczenie z wariantem, gdy zadania CKE z tematu się skończą (najwyżej jedno dziennie na przedmiot)', () => {
    const topics = Object.keys(prio()['mat-p'] ?? {});
    const { days } = buildPlan(input({ until: '2027-02-28', practice: { 'mat-p': topics } }));
    const ex = days.flatMap((d) => d.items.filter((i) => i.kind === 'ćwiczenie').map((i) => ({ d: d.date, s: i.subjectId })));
    expect(ex.length).toBeGreaterThan(0);
    const perDay = new Map<string, number>();
    for (const e of ex) perDay.set(`${e.d}|${e.s}`, (perDay.get(`${e.d}|${e.s}`) ?? 0) + 1);
    expect(Math.max(...perDay.values())).toBe(1);
    expect(buildPlan(input({ until: '2027-02-28' })).days.some((d) => d.items.some((i) => i.kind === 'ćwiczenie'))).toBe(false);
  });

  it('suma minut mieści się w czasie dnia (poza dniami arkusza)', () => {
    const { days } = buildPlan(input({ until: '2027-05-11' }));
    for (const d of days) if (!d.items.some((i) => i.kind === 'arkusz')) expect(d.used).toBeLessThanOrEqual(d.available);
  });

  it('każdy włączony przedmiot z zadaniami dostaje czas w każdym tygodniu', () => {
    const { days } = buildPlan(input({ tasks: bank(20) }));
    const weeks = new Map<string, Set<string>>();
    for (const d of days) for (const i of d.items) if (i.taskId && i.subjectId) {
      const w = weekStart(d.date);
      if (!weeks.has(w)) weeks.set(w, new Set());
      weeks.get(w)!.add(i.subjectId);
    }
    for (const [w, subs] of weeks) if (w >= '2026-11-30') expect([...subs].sort()).toEqual(['ang-p', 'mat-p', 'mat-r', 'pol-p']);
  });

  it('przedmiot bez zadań jest zgłaszany wprost, a pozostałe dostają czas', () => {
    const r = buildPlan(input({ tasks: bank().filter((t) => t.subjectId !== 'pol-p') }));
    expect(r.skipped).toEqual(['pol-p']);
    expect(taskItems(r.days).some((t) => t.subj === 'mat-p')).toBe(true);
  });

  it(`to samo zadanie najwyżej raz na ${MIN_GAP} dni`, () => {
    const { days } = buildPlan(input({ until: '2027-05-11', tasks: bank(2) }));
    const last = new Map<string, string>();
    for (const t of taskItems(days)) {
      const prev = last.get(t.id);
      if (prev) expect(diffDays(t.date, prev)).toBeGreaterThanOrEqual(MIN_GAP);
      last.set(t.id, t.date);
    }
  });

  it('po słabym wyniku planuje inne zadanie z tego samego tematu', () => {
    const srs = new Map([['mat-r-pochodne-0', { status: 'do powtórki' as const, step: 0, nextReview: '2026-11-23', lastDate: '2026-11-19', lastPct: 20, attempts: 1 }]]);
    const { days } = buildPlan(input({ srs, until: '2026-11-23', tasks: bank().filter((t) => t.subjectId === 'mat-r'), enabled: { 'mat-p': false, 'mat-r': true, 'pol-p': false, 'ang-p': false } }));
    const ids = days[0].items.map((i) => i.taskId);
    expect(ids).not.toContain('mat-r-pochodne-0');
    expect(ids.some((x) => x?.startsWith('mat-r-pochodne-'))).toBe(true);
  });

  it('nie planuje zadań bez obrazu', () => {
    const tasks = bank().map((t, i) => (i % 2 ? { ...t, image: false } : t));
    const noImg = new Set(tasks.filter((t) => !t.image).map((t) => t.id));
    const { days } = buildPlan(input({ tasks, until: '2027-02-28' }));
    for (const t of taskItems(days)) expect(noImg.has(t.id)).toBe(false);
  });

  it('arkusz próbny się nie powtarza, dopóki są nierozwiązane', () => {
    const { days } = buildPlan(input({ today: '2027-02-01', until: '2027-05-11' }));
    const mocks = days.flatMap((d) => d.items.filter((i) => i.kind === 'arkusz').map((i) => ({ key: mockKey(i.examId!, i.partId), subj: i.subjectId! })));
    expect(mocks.length).toBeGreaterThan(4);
    // powtórka arkusza dopiero wtedy, gdy wszystkie arkusze przedmiotu (4 lata) już były
    const seen = new Map<string, Set<string>>();
    for (const m of mocks) {
      const set = seen.get(m.subj) ?? new Set<string>();
      if (set.has(m.key)) expect(set.size).toBeGreaterThanOrEqual(m.subj === 'pol-p' ? 8 : 4);
      set.add(m.key);
      seen.set(m.subj, set);
    }
  });

  it('arkusz już rozwiązany nie wraca do planu, dopóki są nierozwiązane', () => {
    const done = new Set(['MR-2023', 'MR-2024'].map((id) => mockKey(id, null)));
    const { days } = buildPlan(input({ today: '2027-02-01', until: '2027-05-11', mocksDone: done }));
    const mr = days.flatMap((d) => d.items.filter((i) => i.kind === 'arkusz' && i.subjectId === 'mat-r').map((i) => i.examId));
    expect(mr.slice(0, 2).sort()).toEqual(['MR-2025', 'MR-2026']);
  });

  it('pula zadań wyczerpana: wracają zadania zrobione dawno temu', () => {
    const tasks = bank(1).filter((t) => t.subjectId === 'mat-r');
    const srs = new Map(tasks.map((t) => [t.id, { status: 'zrobione' as const, step: 3, nextReview: null, lastDate: '2026-11-01', lastPct: 95, attempts: 3 }]));
    const { days } = buildPlan(input({ tasks, srs, until: '2026-11-23', enabled: { 'mat-p': false, 'mat-r': true, 'pol-p': false, 'ang-p': false } }));
    expect(days[0].items.some((i) => i.taskId && i.subjectId === 'mat-r')).toBe(true);
  });

  it('arkusz nie w sobotę z korepetycjami, gdy niedziela ma tyle samo czasu', () => {
    const { days } = buildPlan(input({ today: '2027-03-08', until: '2027-04-04', noLightDay: true }));
    for (const d of days) if (d.items.some((i) => i.kind === 'arkusz') && d.weekday === 6) expect(d.items.some((i) => i.kind === 'korepetycje')).toBe(false);
  });

  it('polski: arkusz dzielony na dwie części w osobnych dniach', () => {
    const { days } = buildPlan(input({ today: '2027-02-01', until: '2027-05-04' }));
    const pol = days.flatMap((d) => d.items.filter((i) => i.kind === 'arkusz' && i.subjectId === 'pol-p').map((i) => ({ date: d.date, part: i.partId, exam: i.examId })));
    expect(pol.length).toBeGreaterThanOrEqual(2);
    const first = pol.filter((p) => p.exam === pol[0].exam);
    expect(first.map((p) => p.part)).toEqual(['A1', 'A2']);
    expect(first[0].date).not.toBe(first[1].date);
  });

  it('dzień przed egzaminem blokuje tylko ten przedmiot', () => {
    const { days } = buildPlan(input({ today: '2027-05-03', until: '2027-05-10' }));
    const before = days.find((d) => d.date === '2027-05-10')!;
    expect(before.items.some((i) => i.kind === 'przegląd' && i.subjectId === 'mat-r')).toBe(true);
    expect(before.items.some((i) => i.subjectId === 'mat-r' && i.taskId)).toBe(false);
    // 3 maja (dzień przed polskim): przegląd polskiego, a inne przedmioty dalej mają naukę
    const prevPol = days.find((d) => d.date === '2027-05-03')!;
    expect(prevPol.items.some((i) => i.kind === 'przegląd' && i.subjectId === 'pol-p')).toBe(true);
    expect(prevPol.items.some((i) => i.subjectId !== 'pol-p' && (i.taskId || i.kind === 'arkusz'))).toBe(true);
    expect(prevPol.items.some((i) => i.subjectId === 'pol-p' && i.taskId)).toBe(false);
  });

  it('diagnozy po jednej dziennie, tylko gdy da się je złożyć', () => {
    const { days } = buildPlan(input({ diagnosed: new Set(), diagnosisMinutes: { 'mat-r': 30, 'mat-p': 30, 'ang-p': 30 }, until: '2026-11-30' }));
    const diag = days.map((d) => d.items.filter((i) => i.kind === 'diagnoza').map((i) => i.subjectId));
    expect(diag.slice(0, 3).every((x) => x.length === 1)).toBe(true);
    expect(diag.flat()).not.toContain('pol-p');
    expect(new Set(diag.flat()).size).toBe(3);
  });
});

describe('ręczne zmiany planu', () => {
  it('zamiana zmienia tylko jedną pozycję, reszta dnia zostaje ta sama', () => {
    const first = buildPlan(input({ until: '2026-11-23' })).days[0];
    const tasks = first.items.filter((i) => i.taskId);
    const old = tasks[0];
    const by = { ...old, ref: 't:mat-r-stereometria-5', taskId: 'mat-r-stereometria-5', topicId: 'stereometria', manual: true };
    const order = first.items.map((i) => (i.ref === old.ref ? by.ref : i.ref));
    const again = buildPlan(input({ until: '2026-11-23', overrides: { '2026-11-23': { remove: [old.ref], add: [by], order } } })).days[0];
    expect(again.items.map((i) => i.ref)).toEqual(order);
  });

  it('usunięcie nie dokłada innej pozycji w to miejsce', () => {
    const first = buildPlan(input({ until: '2026-11-23' })).days[0];
    const del = first.items.find((i) => i.taskId)!;
    const again = buildPlan(input({ until: '2026-11-23', overrides: { '2026-11-23': { remove: [del.ref], add: [] } } })).days[0];
    expect(again.items.map((i) => i.ref)).toEqual(first.items.map((i) => i.ref).filter((r) => r !== del.ref));
  });

  it('usunięta pozycja nie wraca, dodana jest w planie, kolejność jest zachowana', () => {
    const first = buildPlan(input({ until: '2026-11-23' })).days[0];
    const removed = first.items.find((i) => i.taskId)!;
    const added = { ...removed, ref: 't:mat-r-ciagi-5', taskId: 'mat-r-ciagi-5', manual: true };
    const again = buildPlan(input({ until: '2026-11-23', overrides: { '2026-11-23': { remove: [removed.ref], add: [added], order: [added.ref] } } })).days[0];
    expect(again.items.map((i) => i.ref)).not.toContain(removed.ref);
    expect(again.items[0].ref).toBe(added.ref);
    expect(again.items[0].manual).toBe(true);
  });

  it('zadanie przeniesione na jutro nie pojawia się dziś', () => {
    const first = buildPlan(input({ until: '2026-11-24' })).days;
    const moved = first[0].items.find((i) => i.taskId)!;
    const r = buildPlan(input({ until: '2026-11-24', overrides: { '2026-11-23': { remove: [moved.ref], add: [] }, '2026-11-24': { remove: [], add: [{ ...moved, manual: true }] } } })).days;
    expect(r[0].items.map((i) => i.ref)).not.toContain(moved.ref);
    expect(r[1].items.map((i) => i.ref)).toContain(moved.ref);
  });

  it('propozycje zamiany: z tego samego tematu, bez zadań z planu', () => {
    const s = suggestTasks(bank(), new Map(), 'mat-p', 'ciagi', new Set(['mat-p-ciagi-0']), '2026-11-23', 3);
    expect(s).toHaveLength(3);
    for (const t of s) {
      expect(t.topics[0]).toBe('ciagi');
      expect(t.id).not.toBe('mat-p-ciagi-0');
    }
  });
});

describe('plan, wersja 6', () => {
  it('lżejszy dzień (niedziela): połowa czasu, bez arkusza i nowych zadań', () => {
    const { days } = buildPlan(input({ today: '2027-03-08', until: '2027-04-04' }));
    const sundays = days.filter((d) => d.weekday === 0 && d.available > 0);
    expect(sundays.length).toBeGreaterThan(0);
    for (const d of sundays) {
      expect(d.items.some((i) => i.kind === 'arkusz' || i.kind === 'diagnoza' || i.kind === 'wypracowanie')).toBe(false);
      expect(d.items.some((i) => i.kind === 'zadanie' && !i.reason.startsWith('Zaległe'))).toBe(false);
      expect(d.notes.some((n) => n.startsWith('Lżejszy dzień'))).toBe(true);
    }
  });

  it('zaległe zadanie wraca jako pierwsze', () => {
    const base = input({ today: '2027-01-12', until: '2027-01-12' });
    const pick = base.tasks.find((t) => !t.essay && t.subjectId === 'mat-p')!;
    const { days } = buildPlan({ ...base, missed: [{ id: pick.id, date: '2027-01-10' }] });
    const it = days[0].items.find((i) => i.taskId === pick.id);
    expect(it?.reason).toMatch(/^Zaległe z 10\.01/);
  });

  it('ostatnie 2 tygodnie: wraca zadanie, które kiedyś poszło słabo', () => {
    const base = input({ today: '2027-04-21', until: '2027-04-25' });
    const t = base.tasks.find((x) => !x.essay && x.subjectId === 'mat-p')!;
    const srs = new Map(base.srs);
    srs.set(t.id, { status: 'zrobione', step: 4, nextReview: null, lastDate: '2027-03-01', lastPct: 100, attempts: 4 });
    const { days } = buildPlan({ ...base, srs, everWrong: new Set([t.id]) });
    const hit = days.flatMap((d) => d.items).find((i) => i.taskId === t.id);
    expect(hit?.reason).toMatch(/Przegląd błędów/);
  });
});

describe('plan, wersja 7: dział tygodnia', () => {
  it('nowy dział zaczyna się od teorii, a większość zadań przedmiotu jest z tego działu', () => {
    const tasks = bank().filter((t) => t.subjectId === 'mat-p');
    const topics = [...new Set(tasks.map((t) => t.topics[0]))];
    const { days, todayBlocks } = buildPlan(input({ today: '2026-11-23', until: '2026-11-29', tasks, enabled: { 'mat-p': true, 'mat-r': false, 'pol-p': false, 'ang-p': false }, theory: { 'mat-p': topics } }));
    const blk = todayBlocks?.['mat-p'];
    expect(blk).toBeTruthy();
    const first = days[0].items.filter((i) => i.subjectId === 'mat-p');
    expect(first.some((i) => i.kind === 'teoria' && i.topicId === blk!.topic)).toBe(true);
    // każdego dnia przeważa jeden dział (nie skacze po wielu), a teoria działu pojawia się raz
    for (const d of days) {
      const ts = d.items.filter((i) => i.taskId && i.subjectId === 'mat-p');
      if (ts.length < 3) continue;
      const counts = new Map<string, number>();
      for (const i of ts) counts.set(i.topicId!, (counts.get(i.topicId!) ?? 0) + 1);
      expect(Math.max(...counts.values()) / ts.length, d.date).toBeGreaterThanOrEqual(0.5);
    }
    expect(days.flatMap((d) => d.items).filter((i) => i.kind === 'teoria' && i.topicId === blk!.topic)).toHaveLength(1);
  });
  it('zapamiętany dział zostaje, dopóki nie minie 7 dni', () => {
    const tasks = bank().filter((t) => t.subjectId === 'mat-p');
    const topic = tasks[tasks.length - 1].topics[0];
    const { todayBlocks } = buildPlan(input({ today: '2026-11-25', until: '2026-11-26', tasks, enabled: { 'mat-p': true, 'mat-r': false, 'pol-p': false, 'ang-p': false }, blocks: { 'mat-p': { topic, start: '2026-11-23' } } }));
    expect(todayBlocks?.['mat-p']?.topic).toBe(topic);
  });
});

describe('umiejętności w planie (matematyka)', () => {
  const only = { 'mat-p': true, 'mat-r': false, 'pol-p': false, 'ang-p': false };
  const SK: Record<string, string> = {};
  const tasks: PlanTask[] = [];
  for (let i = 0; i < 8; i++) {
    tasks.push(planTask(`log-${i}`, 'mat-p', 'logarytmy'));
    SK[`log-${i}`] = i % 2 ? 'rownania-logarytmiczne' : 'logarytm-obliczanie';
    tasks.push(planTask(`ciag-${i}`, 'mat-p', 'ciagi'));
    SK[`ciag-${i}`] = i < 4 ? 'ciag-arytmetyczny' : 'ciag-geometryczny';
    tasks.push(planTask(`pl-${i}`, 'mat-p', 'planimetria'));
    SK[`pl-${i}`] = 'trojkaty-pitagoras';
  }
  const skillOf = (id: string) => (SK[id] ? [SK[id]] : []);
  const base = (over: Partial<PlannerInput> = {}) =>
    input({ today: '2026-11-23', until: '2026-12-06', tasks, enabled: only, skillOf, blocks: { 'mat-p': { topic: 'logarytmy', start: '2026-11-23' } }, ...over });

  it('w dziale tygodnia najpierw zadania ze słabej umiejętności', () => {
    const { days } = buildPlan(base({ skillNeed: { 'mat-p': { 'logarytm-obliczanie': 0.1, 'rownania-logarytmiczne': 0.9, 'ciag-arytmetyczny': 0.3 } } }));
    const first = days[0].items.filter((i) => i.taskId?.startsWith('log-'));
    expect(first.length).toBeGreaterThan(0);
    expect(SK[first[0].taskId!]).toBe('rownania-logarytmiczne');
  });

  it('sprawdza niesprawdzoną umiejętność z zaczętego działu, najwyżej co 3 dni', () => {
    const { days } = buildPlan(base({ skillNeed: { 'mat-p': { 'logarytm-obliczanie': 0.4, 'rownania-logarytmiczne': 0.4, 'ciag-arytmetyczny': 0.3 } } }));
    const probes = days.flatMap((d) => d.items.filter((i) => i.reason.startsWith('Sprawdzenie umiejętności')).map((i) => ({ date: d.date, id: i.taskId! })));
    expect(probes.length).toBeGreaterThan(0);
    // ciągi są zaczęte (ciąg arytmetyczny sprawdzony), więc sprawdza ciąg geometryczny; planimetrii nie
    expect(probes.every((p) => SK[p.id] === 'ciag-geometryczny')).toBe(true);
    // po zaplanowanym sprawdzeniu umiejętność uznaję za sprawdzoną: jedno sprawdzenie na umiejętność
    expect(probes).toHaveLength(1);
  });

  it('bez danych o umiejętnościach plan działa jak wcześniej', () => {
    const a = buildPlan(base({ skillOf: undefined }));
    const b = buildPlan(base({ skillOf: undefined, skillNeed: undefined }));
    expect(taskItems(a.days)).toEqual(taskItems(b.days));
    expect(a.days.flatMap((d) => d.items).some((i) => i.reason.startsWith('Sprawdzenie'))).toBe(false);
  });
});

describe('wypracowania i plany wypracowań', () => {
  const essays = (n: number): PlanTask[] => Array.from({ length: n }, (_, i) => ({ ...planTask(`pol-ess-${i}`, 'pol-p', 'pol-wypracowanie'), essay: true, minutes: 60 }));
  const many = { dayMinutes: [90, 90, 90, 90, 90, 90, 90] };

  it('polski: wypracowanie co 7 dni do marca, między nimi plan wypracowania', () => {
    const plan = buildPlan(input({ ...many, tasks: [...bank(), ...essays(12)], noLightDay: true }));
    const dates = plan.days.flatMap((d) => d.items.filter((i) => i.kind === 'wypracowanie' && i.subjectId === 'pol-p').map(() => d.date));
    expect(dates.length).toBeGreaterThanOrEqual(4);
    for (let i = 1; i < dates.length; i++) expect(diffDays(dates[i], dates[i - 1])).toBeLessThanOrEqual(8);
    const plans = plan.days.filter((d) => d.items.some((i) => i.kind === 'plan-wypracowania'));
    expect(plans.length).toBeGreaterThan(0);
    for (const d of plans) expect(d.items.some((i) => i.kind === 'wypracowanie')).toBe(false);
  });

  it('od fazy powtórki polski pisze częściej (co 4 dni)', () => {
    const plan = buildPlan(input({ ...many, today: '2027-03-02', until: '2027-04-01', tasks: [...bank(), ...essays(20)], noLightDay: true }));
    const dates = plan.days.flatMap((d) => d.items.filter((i) => i.kind === 'wypracowanie' && i.subjectId === 'pol-p').map(() => d.date));
    expect(dates.length).toBeGreaterThanOrEqual(6);
  });
});

describe('przeplatanie rośnie po poznaniu działu', () => {
  it('po pierwszych zadaniach działu tygodnia więcej zadań z innych działów', () => {
    const only = { 'mat-p': true, 'mat-r': false, 'pol-p': false, 'ang-p': false };
    const tasks = ['logarytmy', 'ciagi', 'planimetria', 'potegi', 'funkcje'].flatMap((t) => Array.from({ length: 20 }, (_, i) => planTask(`mp-${t}-${i}`, 'mat-p', t)));
    // wcześniejsze działy już ćwiczone (mają ślad w powtórkach), dział tygodnia: logarytmy
    const srs = new Map(tasks.filter((t) => !t.topics.includes('logarytmy') && t.id.endsWith('-0')).map((t) => [t.id, { status: 'do powtórki' as const, step: 2, nextReview: '2026-11-20', lastDate: '2026-11-10', lastPct: 70, attempts: 1 }]));
    const plan = buildPlan(input({ today: '2026-11-23', until: '2026-11-29', tasks, srs, enabled: only, noLightDay: true, dayMinutes: [80, 80, 80, 80, 80, 80, 80], blocks: { 'mat-p': { topic: 'logarytmy', start: '2026-11-23' } }, priorities: { 'mat-p': { logarytmy: 1, ciagi: 0.5, planimetria: 0.4, potegi: 0.3, funkcje: 0.2 } } }));
    const share = (d: (typeof plan.days)[number]) => {
      const ts = d.items.filter((i) => i.taskId);
      return ts.length ? ts.filter((i) => i.topicId !== 'logarytmy').length / ts.length : 0;
    };
    // dzień 2: jeszcze poznawanie działu (70/30); dni 3-5: po 6 zadaniach więcej innych działów
    const later = plan.days.filter((d) => d.date >= '2026-11-25' && d.date <= '2026-11-27');
    for (const d of later) expect(share(d)).toBeGreaterThanOrEqual(0.3);
    expect(share(plan.days[1])).toBeLessThan(0.3);
  });
});
