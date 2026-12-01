// Kamienie milowe: lista w Postępie i karta „nowy kamień milowy” na Starcie.

import { useMemo, useState } from 'react';
import { useStore } from '../store/AppStore';
import { BOOKS, EPOCHS } from '../store/books';
import { milestones, type Milestone } from '../logic/milestones';
import { lsGet, lsSet } from '../store/local';
import { Icon } from '../ui/icons';
import { Illustration } from '../ui/Illustration';
import { useBookProgress } from './Books';

const LS_SEEN = 'matura2027-kamienie';

export function useMilestones(): Milestone[] {
  const { d, data, today } = useStore();
  const books = useBookProgress();
  return useMemo(() => {
    const epochs = EPOCHS.map((e) => {
      const list = BOOKS.filter((b) => b.epokaId === e.id && b.obowiazkowa);
      return { name: e.nazwa, done: list.filter((b) => books.get(b.id)?.status === 'opanowana').length, total: list.length };
    });
    const cardReviews = data.cards.reduce((a, c) => a + (c.reviews ?? 0), 0);
    return milestones({ active: d.active, days: d.days, today, cardReviews, epochs });
  }, [d.active, d.days, data.cards, today, books]);
}

function readSeen(): Set<string> | null {
  try {
    const v = lsGet(LS_SEEN);
    return v ? new Set(JSON.parse(v) as string[]) : null;
  } catch {
    return null;
  }
}

/** Na Starcie: świeżo zdobyte kamienie (przy pierwszym uruchomieniu wszystkie zdobyte uznaję za widziane). */
export function NewMilestoneCard() {
  const all = useMilestones();
  const [seen, setSeen] = useState(readSeen);
  const done = all.filter((m) => m.done);
  if (!seen) {
    lsSet(LS_SEEN, JSON.stringify(done.map((m) => m.id)));
    return null;
  }
  const fresh = done.filter((m) => !seen.has(m.id));
  if (!fresh.length) return null;
  const close = () => {
    const next = new Set([...seen, ...done.map((m) => m.id)]);
    lsSet(LS_SEEN, JSON.stringify([...next]));
    setSeen(next);
  };
  return (
    <section className="card ms-new" aria-live="polite">
      <Illustration kind="gotowe" size={56} />
      <span className="grow">
        <b>{fresh.length === 1 ? 'Nowy kamień milowy' : `Nowe kamienie milowe (${fresh.length})`}</b>
        <br />
        <span className="small">{fresh.map((m) => m.name).join(' · ')}</span>
      </span>
      <button type="button" className="btn btn-quiet btn-sm" onClick={close}>
        Super
      </button>
    </section>
  );
}

export function MilestonesSection() {
  const all = useMilestones();
  const groups = [...new Set(all.map((m) => m.group))];
  const done = all.filter((m) => m.done).length;
  return (
    <details className="card pg-sec">
      <summary>
        <b>Kamienie milowe</b> <span className="small muted tnum">{done} z {all.length}</span>
      </summary>
      <div className="stack" style={{ paddingTop: 8 }}>
        {groups.map((g) => {
          const list = all.filter((m) => m.group === g);
          // w drabince pokazuję zdobyte i najbliższy następny próg
          const firstTodo = list.findIndex((m) => !m.done);
          const shown = g === 'Lektury' || g === 'Arkusze' ? list : list.filter((m, i) => m.done || i === firstTodo);
          return (
            <div key={g} className="stack-2">
              <span className="small muted" style={{ fontWeight: 650 }}>
                {g}
              </span>
              <div className="ms-grid">
                {shown.map((m) => (
                  <div key={m.id} className={`ms${m.done ? ' done' : ''}`}>
                    <span className="ms-badge" aria-hidden="true">
                      <Icon name={m.done ? 'ok' : 'flaga'} size={18} />
                    </span>
                    <span className="grow">
                      <span className="ms-name">{m.name}</span>
                      {!m.done ? (
                        <span className="lk2-bar" aria-hidden="true">
                          <i style={{ width: `${Math.round(m.progress * 100)}%`, background: 'var(--atrament)' }} />
                        </span>
                      ) : null}
                      <span className="small muted tnum">{m.done ? 'zdobyte' : m.detail}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </details>
  );
}
