import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { taskIdFor } from '../src/logic/cke';
import own from '../src/data/wyjasnienia-wlasne.json';
import cke from '../src/data/rozwiazania-matematyka.json';
import closed from '../src/data/wyjasnienia-zamkniete.json';

type Exam = { id: string; family: string; tasks: { nr: string }[] };
const exams = JSON.parse(readFileSync('data/exams.json', 'utf8')).exams as Exam[];
const tasks = exams.filter((e) => e.family === 'matematyka').map((e) => ({ id: e.id, ids: e.tasks.map((t) => taskIdFor(e.id, t.nr)) }));
const all = new Set(tasks.flatMap((x) => x.ids));

describe('own explanations for CKE maths tasks', () => {
  it.each(Object.entries(own as Record<string, string[]>))('%s', (id, steps) => {
    expect(all.has(id)).toBe(true);
    expect(id in cke).toBe(false);
    expect(steps.length).toBeGreaterThanOrEqual(2);
    expect(steps.length).toBeLessThanOrEqual(4);
    for (const s of steps) expect(s).not.toMatch(/\$|\\|—/);
  });
  it('every maths task from the 2023-2026 sheets, the 2022 and 2015-2018 basic sheets and CKE collections has an explanation', () => {
    const missing = tasks
      .filter((x) => /-2[3456]\d\d$|^INF-|^ZBIOR-|^MMAP-P0-100-22|^MMAP-P0-100-1[5678]05/.test(x.id))
      .flatMap((x) => x.ids)
      .filter((id) => !(id in cke) && !(id in own) && !(id in closed));
    expect(missing).toEqual([]);
  });
});
