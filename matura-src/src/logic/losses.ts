// Gdzie tracisz punkty i czas: z wyników (ostatnie 60 dni) liczę dla tematów przedmiotu
// utracone punkty i czas względem czasu, jaki plan zakłada na zadanie (tempo CKE).

import type { ResultEvent, SubjectId } from '../model';
import { addDays } from './dates';

export interface TopicLoss {
  topic: string;
  n: number;
  lost: number;
  max: number;
  /** średni czas na zadanie i czas zakładany (s) */
  avgSec: number;
  expSec: number;
}

export function topicLosses(results: ResultEvent[], subj: SubjectId, today: string, minutesOf: (taskId: string) => number | null, days = 60): TopicLoss[] {
  const from = addDays(today, -days);
  const m = new Map<string, TopicLoss & { secN: number; expN: number; secSum: number; expSum: number }>();
  for (const r of results) {
    if (r.subj !== subj || r.d < from || r.max <= 0 || r.src === 'wypracowanie') continue;
    const exp = minutesOf(r.task);
    for (const t of r.topics.length ? r.topics : []) {
      const w = 1 / r.topics.length;
      const cur = m.get(t) ?? { topic: t, n: 0, lost: 0, max: 0, avgSec: 0, expSec: 0, secN: 0, expN: 0, secSum: 0, expSum: 0 };
      cur.n += 1;
      cur.lost += (r.max - r.pts) * w;
      cur.max += r.max * w;
      // czas tylko dla zadań rozwiązywanych osobno (w arkuszu czas jest na całość)
      if (!r.session && r.sec > 0 && exp) {
        cur.secSum += r.sec;
        cur.expSum += exp * 60;
        cur.secN += 1;
      }
      m.set(t, cur);
    }
  }
  return [...m.values()].map(({ secN, secSum, expSum, expN: _e, ...x }) => ({ ...x, lost: Math.round(x.lost * 10) / 10, avgSec: secN ? secSum / secN : 0, expSec: secN ? expSum / secN : 0 }));
}

export const byLostPoints = (l: TopicLoss[], n = 5) => l.filter((x) => x.lost > 0).sort((a, b) => b.lost - a.lost).slice(0, n);
/** Tematy, w których zadania zajmują wyraźnie więcej czasu niż zakłada plan (co najmniej 3 zadania). */
export const bySlowness = (l: TopicLoss[], n = 3) =>
  l.filter((x) => x.expSec > 0 && x.avgSec > x.expSec * 1.3).sort((a, b) => b.avgSec / b.expSec - a.avgSec / a.expSec).slice(0, n);
