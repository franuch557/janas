import { describe, expect, it } from 'vitest';
import { normalizeExams } from '../src/logic/cke';
import { gradeTask } from '../src/logic/mathGrade';
import { MATH_SKILLS } from '../src/data/skills';
import { OWN_EXAM, OWN_KEYS, OWN_SKILLS, OWN_STEPS, OWN_TASKS } from '../src/data/zadaniaWlasne';
import params from '../src/data/ocena-matematyka.json';

const exam = normalizeExams({ exams: [OWN_EXAM] } as never, OWN_SKILLS as never)[0];
const ids = new Set(MATH_SKILLS.map((s) => s.id));

describe('own extended maths tasks', () => {
  it('are read like an exam', () => {
    expect(exam.tasks).toHaveLength(OWN_TASKS.length);
    for (const t of exam.tasks) expect(t.text && t.rubric && t.topics.length).toBeTruthy();
  });
  it.each(OWN_TASKS.map((t) => [t.nr, t] as const))('task %s', (nr, t) => {
    const id = `${OWN_EXAM.id}-n${nr}`;
    for (const s of t.skills) expect(ids.has(s), s).toBe(true);
    for (const s of OWN_STEPS[id]) expect(s).not.toMatch(/\$|\\|—/);
    expect(t.levels[0][0]).toBe(t.points);
    expect(t.text.split('$').length % 2).toBe(1);
    const key = OWN_KEYS[id];
    if (!key) return expect(t.result).toBeNull();
    const full = t.steps.join('\n');
    const g = gradeTask(key, t.points, full, params.params)!;
    expect(g.points, g.missing.join('; ')).toBe(t.points);
    // pusty wynik bez rozwiązania i cudze rozwiązanie nie dają kompletu
    expect(gradeTask(key, t.points, t.result!, params.params)!.points).toBeLessThan(t.points);
    expect(gradeTask(key, t.points, 'x = 123\n5 + 6 = 11\ny = 77', params.params)!.points).toBe(0);
  });
  it('a closed interval is not an open one', () => {
    const t = OWN_TASKS.find((x) => x.nr === '15')!;
    const text = t.steps.join('\n').replace('m ∈ (−1, 3)', 'm ∈ [−1, 3]');
    expect(gradeTask(OWN_KEYS[`${OWN_EXAM.id}-n15`], 4, text, params.params)!.points).toBeLessThan(4);
  });
  it('half of a two-part result is not full marks', () => {
    const cut = (nr: string, drop: RegExp) => {
      const t = OWN_TASKS.find((x) => x.nr === nr)!;
      const text = t.steps.join('\n').split('\n').filter((l) => !drop.test(l)).join('\n');
      return [gradeTask(OWN_KEYS[`${OWN_EXAM.id}-n${nr}`], t.points, text, params.params)!.points, t.points];
    };
    for (const [nr, re] of [['9', /r = |84\/21/], ['10', /\|AD\| = 15|15√3/], ['11', /x\/3/], ['12', /3\/5|6\/10/], ['19', /3\/8/], ['20', /V = 32|V\(4\)/], ['2', /x = 2|x − 2/]] as const) {
      const [got, max] = cut(nr, re);
      expect.soft(got, nr).toBeLessThan(max);
    }
  });
});
