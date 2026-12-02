import { SUBJECTS, type SubjectId } from '../../model';
import type { AppTask, Derived } from '../../store/derived';

/** Up to n tasks for a quick set: unsolved first, random order within each group, no essays. */
export function pickTasks(tasks: AppTask[], done: (id: string) => boolean, n = 5, rnd: () => number = Math.random): AppTask[] {
  return tasks
    .filter((t) => !t.essay)
    .map((t) => ({ t, k: (done(t.id) ? 1 : 0) + rnd() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((x) => x.t);
}

/** Topic to fix first: the lowest mastery among topics with results, weighted topics only. */
export function weakestTopic(d: Pick<Derived, 'mastery' | 'weights' | 'available'>, enabled: Record<SubjectId, boolean>): { subject: SubjectId; topic: string } | null {
  let best: { subject: SubjectId; topic: string; v: number } | null = null;
  for (const s of SUBJECTS) {
    if (!enabled[s.id]) continue;
    for (const [topic, m] of Object.entries(d.mastery[s.id])) {
      if (m?.value == null || !(d.weights[s.id][topic] > 0)) continue;
      if (!d.available[s.id].some((t) => !t.essay && t.topics.includes(topic))) continue;
      if (!best || m.value < best.v) best = { subject: s.id, topic, v: m.value };
    }
  }
  return best && { subject: best.subject, topic: best.topic };
}
