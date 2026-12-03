// Szybki plan wypracowania na czas: losowy temat z arkuszy CKE, 15 minut na tezę,
// argumenty, kontekst i wniosek. Gotowy plan zapisuje się w „Moich notatkach”.

import { useMemo, useState } from 'react';
import { useStore } from '../store/AppStore';
import { fmtClock } from '../logic/format';
import { useNow } from '../ui/common';
import { Icon } from '../ui/icons';
import { go, goBack } from '../ui/router';
import { useNote } from './Notes';
import { EMPTY_PLAN, EssayPlanForm, planAsNote, planChecks, topicText, type EssayPlan } from './essayPlan';

const LIMIT = 15 * 60_000;

export function QuickPlan() {
  const { d, today, tick } = useStore();
  const topics = useMemo(() => [...d.tasks.values()].filter((t) => t.essay && t.subjectId === 'pol-p' && t.summary), [d.tasks]);
  const [id, setId] = useState(() => topics[Math.floor(Math.random() * topics.length)]?.id ?? null);
  const [plan, setPlan] = useState<EssayPlan>(EMPTY_PLAN);
  const [t0, setT0] = useState(() => Date.now());
  const [done, setDone] = useState(false);
  const now = useNow(1000, !done);
  const t = id ? d.tasks.get(id) : undefined;
  const { save } = useNote(`plan:${id ?? ''}`);
  if (!t) return <div className="page"><p className="muted">{d.packsLoading ? 'Ładowanie tematów…' : 'Brak tematów wypracowań.'}</p></div>;
  const left = LIMIT - (now - t0);
  const checks = planChecks(plan);
  const ok = checks.filter((c) => c.ok).length;
  const finish = () => {
    setDone(true);
    if (planAsNote(plan).trim()) {
      save(`Plan: ${topicText(t).slice(0, 80)}`, { text: planAsNote(plan) });
      // plan wypracowania z planu dnia: gotowy plan odhacza pozycję
      const it = d.todayPlan?.items.find((i) => i.kind === 'plan-wypracowania');
      if (it && !d.doneOf(today, it)) tick(it.ref);
    }
  };
  const next = () => {
    const others = topics.filter((x) => x.id !== id);
    setId(others[Math.floor(Math.random() * others.length)]?.id ?? id);
    setPlan(EMPTY_PLAN);
    setT0(Date.now());
    setDone(false);
  };
  return (
    <div className="focus">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={goBack}>
            <Icon name="zamknij" />
          </button>
          <span className="where">Szybki plan wypracowania</span>
          {!done ? (
            <span className={`timer${left <= 0 ? ' over' : ''}`} role="timer" aria-label="Czas na plan">
              <Icon name="zegar" size={20} />
              {left > 0 ? fmtClock(left) : `+${fmtClock(-left)}`}
            </span>
          ) : null}
        </div>
      </header>
      <div className="focus-body">
        <div className="page" style={{ maxWidth: 760, margin: 0 }}>
          {!done ? (
            <>
              <EssayPlanForm t={t} plan={plan} onChange={setPlan} />
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-phone-block" onClick={finish}>
                  Gotowe ({ok} z {checks.length})
                </button>
                <button type="button" className="btn btn-quiet btn-phone-block" onClick={next}>
                  Inny temat
                </button>
              </div>
            </>
          ) : (
            <>
              <section className="card res-hero stack-2">
                <span className="eyebrow">Plan w {fmtClock(Math.min(now, Date.now()) - t0)}</span>
                <b className="tnum" style={{ fontSize: '2.5rem', lineHeight: 1 }}>
                  {ok} z {checks.length}
                </b>
                <span className="muted">wymagań CKE w planie</span>
              </section>
              {ok < checks.length ? (
                <section className="card stack-2">
                  <h2>Do uzupełnienia</h2>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                    {checks.filter((c) => !c.ok).map((c) => (
                      <li key={c.label}>
                        <b>{c.label}.</b> {c.tip}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <p className="small muted">Plan zapisał się w „Moich notatkach”.</p>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-phone-block" onClick={next}>
                  Kolejny temat
                </button>
                <button type="button" className="btn btn-secondary btn-phone-block" onClick={() => go({ name: 'wypracowanie', id: t.id })}>
                  Napisz całe wypracowanie
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
