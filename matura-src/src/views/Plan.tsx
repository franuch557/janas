import { useState } from 'react';
import { BLOCK_DAYS, BLOCK_TASKS } from '../logic/planner';
import { topicLevel } from '../logic/levels';
import { SUBJECTS, subjectDef, type SubjectId } from '../model';
import type { DayPlan, PlanItem } from '../model';
import { useStore } from '../store/AppStore';
import { addDays, capitalize, dayName, diffDays, fmtDayMonth, fmtRange, fmtWeekdayDay, weekStart, weekday } from '../logic/dates';
import { count, fmtNum, zadan } from '../logic/format';
import { pct } from '../logic/scoring';
import { Confirm, Empty, IconButton, MoreMenu, SubjectTag, Tag, useMedia } from '../ui/common';
import { Icon } from '../ui/icons';
import { phaseSplit } from '../logic/planner';
import { AddSheet, itemTitle, openItem, shortTopic, SwapSheet, usePlanEdit } from './planParts';
import { go } from '../ui/router';
import { PacksBanner, SyncBanner } from './Start';

const SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];

function PastDay({ date }: { date: string }) {
  const { d } = useStore();
  const res = d.active.results.filter((r) => r.d === date && !r.session);
  const ses = d.active.sessions.filter((s) => s.d === date);
  const ticks = d.active.ticks.filter((t) => t.d === date);
  const parts: string[] = [];
  for (const s of ses) parts.push(`${s.mode === 'diagnoza' ? 'Diagnoza' : 'Arkusz'}, ${fmtNum(s.pts)} z ${s.max} pkt`);
  if (res.length) {
    const p = res.reduce((a, r) => a + r.pts, 0);
    const m = res.reduce((a, r) => a + r.max, 0);
    parts.push(`${count(res.length, 'zadanie zrobione', 'zadania zrobione', 'zadań zrobionych')}, ${pct(p, m)}%`);
  }
  if (ticks.length && !parts.length) parts.push('nauka odhaczona');
  return <span className="small muted">{parts.length ? parts.join('; ') : 'bez nauki'}</span>;
}

function Row({ date, item, editing, first, last, onSwap }: { date: string; item: PlanItem; editing: boolean; first: boolean; last: boolean; onSwap: () => void }) {
  const { d } = useStore();
  const edit = usePlanEdit();
  const done = d.doneOf(date, item);
  return (
    <div className={`plan-row${done ? ' done' : ''}${editing ? ' editing' : ''}`}>
      <div className="pt">
        <div className="meta">
          <SubjectTag id={item.subjectId} />
          <span className="small muted tnum">{item.minutes} min</span>
          {done ? <Tag tone="ok">zrobione</Tag> : null}
          {item.manual ? <Tag>zmienione przez ciebie</Tag> : null}
        </div>
        {editing ? (
          <span className="tt">{itemTitle(item, d)}</span>
        ) : (
          <button type="button" className="btn btn-quiet" style={{ justifyContent: 'flex-start', padding: 0, whiteSpace: 'normal', textAlign: 'left', color: 'var(--tekst)', minHeight: 48 }} onClick={() => openItem(item, d)} disabled={item.kind === 'korepetycje'}>
            <span className="tt">{itemTitle(item, d)}</span>
          </button>
        )}
      </div>
      {editing ? (
        <div className="edit-btns">
          <IconButton icon="gora" label="Wyżej" onClick={() => edit.move(date, item, -1)} disabled={first} />
          <IconButton icon="dol" label="Niżej" onClick={() => edit.move(date, item, 1)} disabled={last} />
          <MoreMenu
            items={[
              ...(item.taskId ? [{ label: 'Zamień na inne', run: onSwap }] : []),
              { label: 'Przenieś na jutro', run: () => edit.moveTomorrow(date, item) },
              { label: 'Usuń z planu', run: () => edit.remove(date, item), danger: true },
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}

function DayCard({ date, plan, editing, onAdd, onSwap }: { date: string; plan: DayPlan | undefined; editing: boolean; onAdd: () => void; onSwap: (it: PlanItem) => void }) {
  const { today } = useStore();
  const past = date < today;
  const name = `${capitalize(dayName(weekday(date)))}${date === today ? ', dziś' : ''}`;
  const items = plan?.items ?? [];
  const work = items.filter((i) => i.kind !== 'korepetycje');
  const over = plan && plan.used > plan.available;
  return (
    <section className="card stack-2" id={`dzien-${date}`} aria-label={fmtWeekdayDay(date)}>
      <div className="row-between">
        <h3>{name}</h3>
        {past ? (
          <PastDay date={date} />
        ) : work.length ? (
          <span className="small tnum" style={{ color: over ? 'var(--seria)' : 'var(--tekst-2)', fontWeight: over ? 650 : 400 }}>
            {over ? `${plan!.used} z ${plan!.available} min` : `${zadan(work.length)}, ${plan!.used} min`}
          </span>
        ) : (
          <span className="small muted">wolne</span>
        )}
      </div>
      {past ? (
        items.length ? (
          <div>
            {items.map((it, i) => (
              <Row key={it.ref} date={date} item={it} editing={false} first={i === 0} last={i === items.length - 1} onSwap={() => onSwap(it)} />
            ))}
          </div>
        ) : null
      ) : (
        <div>
          {plan?.notes.map((n) => (
            <p key={n} className="small muted">
              {n}
            </p>
          ))}
          {items.map((it, i) => (
            <Row key={it.ref} date={date} item={it} editing={editing} first={i === 0} last={i === items.length - 1} onSwap={() => onSwap(it)} />
          ))}
          <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={onAdd}>
            Dodaj zadanie
          </button>
        </div>
      )}
    </section>
  );
}

/** Oś czasu do matury: trzy fazy nauki i znacznik „dziś”. */
/** Dział tygodnia każdego przedmiotu: postęp do wyjścia z działu (poziom „ćwiczony” albo 7 dni / 10 zadań). */
function WeekBlocks() {
  const { d, today } = useStore();
  const blocks = Object.entries(d.plan.todayBlocks ?? {}) as [SubjectId, { topic: string; start: string }][];
  if (!blocks.length) return null;
  return (
    <section className="card stack-2 wblocks" aria-label="Dział tygodnia">
      <h2 className="side-h" style={{ margin: 0 }}>
        Dział tygodnia
      </h2>
      <div className="wblocks-grid">
        {blocks.map(([sid, b]) => {
          const n = d.active.results.filter((r) => r.subj === sid && r.topics.includes(b.topic) && r.d >= b.start).length;
          const lv = topicLevel(d.active.results, sid, b.topic, d.mastery[sid]?.[b.topic]?.value ?? null, today);
          const dayN = Math.min(BLOCK_DAYS, diffDays(today, b.start) + 1);
          return (
            <button key={sid} type="button" className="wblock" style={{ ['--sc' as string]: `var(--s-${sid})` }} onClick={() => go({ name: 'zadania', subject: sid, topic: b.topic })}>
              <span className="small muted">{subjectDef(sid)?.short}</span>
              <b>{shortTopic(b.topic)}</b>
              <span className="lk2-bar" aria-hidden="true">
                <i style={{ width: `${Math.min(100, Math.round((n / BLOCK_TASKS) * 100))}%`, background: 'var(--sc)' }} />
              </span>
              <span className="small muted tnum">
                dzień {dayN} z {BLOCK_DAYS} · {n} z {BLOCK_TASKS} zadań · poziom: {lv}
              </span>
            </button>
          );
        })}
      </div>
      <p className="small muted" style={{ margin: 0 }}>
        Ok. 70% czasu przedmiotu to dział tygodnia (zaczyna się od lekcji teorii), reszta to powtórki wcześniejszych działów. Dział się zmienia, gdy osiągniesz poziom „ćwiczony”, po 16 zadaniach albo po 7 dniach.
      </p>
    </section>
  );
}

function PhaseBar() {
  const { data, today } = useStore();
  const exams = SUBJECTS.filter((s) => data.stan.enabled[s.id]).map((s) => s.examDate).sort();
  if (!exams.length || exams[0] < today) return null;
  const first = exams[0];
  const last = exams[exams.length - 1];
  const start = [data.stan.startedAt, today].filter(Boolean).sort()[0] as string;
  const { mixed: p2, final: p3 } = phaseSplit(first);
  const phases = [
    { name: 'Nowe działy i podstawy', from: start, to: p2 < p3 ? p2 : p3 },
    { name: 'Arkusze i zadania mieszane', from: p2 < p3 ? p2 : p3, to: p3 },
    { name: 'Powtórki i arkusze na czas', from: p3, to: first },
  ].filter((x) => x.to > x.from);
  const total = Math.max(1, diffDays(last, start));
  const pos = (x: string) => `${Math.min(100, Math.max(0, (diffDays(x, start) / total) * 100))}%`;
  const now = phases.find((x) => today >= x.from && today < x.to) ?? phases[phases.length - 1];
  return (
    <section className="phase card" aria-label="Fazy nauki do matury">
      <div className="phase-head">
        <span>
          Teraz: <b>{now.name.toLowerCase()}</b>
        </span>
        <span className="muted small tnum">do {fmtDayMonth(now.to)}</span>
      </div>
      <div className="phase-bar">
        {phases.map((x, i) => (
          <span key={x.name} className={`phase-seg ph-${i + 1}${x === now ? ' now' : ''}`} style={{ left: pos(x.from), width: `calc(${pos(x.to)} - ${pos(x.from)})` }} title={`${x.name}: ${fmtDayMonth(x.from)} – ${fmtDayMonth(x.to)}`} />
        ))}
        <span className="phase-exams" style={{ left: pos(first), width: `calc(${pos(last)} - ${pos(first)} + 4px)` }} title="Egzaminy" />
        <span className="phase-today" style={{ left: pos(today) }} aria-hidden="true" />
      </div>
      <div className="phase-legend">
        {phases.map((x, i) => (
          <span key={x.name} className={`ph-l ph-${i + 1}`}>
            {x.name}
            <span className="muted tnum"> {fmtDayMonth(x.from)} – {fmtDayMonth(x.to)}</span>
          </span>
        ))}
        <span className="ph-l ph-ex">
          Egzaminy<span className="muted tnum"> {fmtDayMonth(first)} – {fmtDayMonth(last)}</span>
        </span>
      </div>
    </section>
  );
}

/** Kolumna dnia w widoku tygodnia na komputerze. */
function DayColumn({ date, plan, onAdd }: { date: string; plan: DayPlan | undefined; onAdd: () => void }) {
  const { d, today } = useStore();
  const past = date < today;
  const items = plan?.items ?? [];
  const work = items.filter((i) => i.kind !== 'korepetycje');
  const over = plan && plan.used > plan.available;
  const studied = d.days.has(date);
  return (
    <section className={`day-col${date === today ? ' today' : ''}${past ? ' past' : ''}`} aria-label={fmtWeekdayDay(date)}>
      <header className="day-col-h">
        <span className="dc-name">{SHORT[weekday(date)]}</span>
        <span className="dc-date tnum">{Number(date.slice(8))}</span>
        {date === today ? <span className="dc-today">dziś</span> : null}
      </header>
      {plan?.notes.some((n) => n.startsWith('Lżejszy')) ? <span className="dc-light" title={plan.notes.find((n) => n.startsWith('Lżejszy'))}>lżejszy dzień</span> : null}
      <div className="dc-sum small tnum">
        {past ? (studied ? <span style={{ color: 'var(--dobrze-tekst)' }}>nauka zrobiona</span> : work.length ? 'pominięty' : 'wolne') : work.length ? <span style={{ color: over ? 'var(--seria-tekst)' : undefined }}>{plan!.used} min</span> : 'wolne'}
      </div>
      <div className="dc-items">
        {items.map((it) => {
          const done = d.doneOf(date, it);
          return (
            <button
              key={it.ref}
              type="button"
              className={`dc-item${done ? ' done' : past ? ' missed' : ''}`}
              style={it.subjectId ? { ['--sc' as string]: `var(--s-${it.subjectId})` } : undefined}
              onClick={() => openItem(it, d)}
              disabled={it.kind === 'korepetycje'}
            >
              <span className="dc-t">{itemTitle(it, d)}</span>
              <span className="dc-m tnum">
                {done ? <Icon name="ok" size={14} /> : null}
                {it.minutes} min
              </span>
            </button>
          );
        })}
      </div>
      {!past ? (
        <button type="button" className="dc-add" onClick={onAdd} aria-label={`Dodaj zadanie: ${fmtWeekdayDay(date)}`}>
          + Dodaj
        </button>
      ) : null}
    </section>
  );
}

export function PlanView() {
  const { d, today, updateStan, toast } = useStore();
  const [ws, setWs] = useState(weekStart(today));
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [swap, setSwap] = useState<{ date: string; item: PlanItem } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const wide = useMedia('(min-width: 1080px)');
  const [sel, setSel] = useState(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const byDate = new Map(d.plan.days.map((x) => [x.date, x]));
  const lastPlan = d.plan.days[d.plan.days.length - 1]?.date ?? today;

  const dot = (date: string) => {
    if (date >= today) return '';
    const p = byDate.get(date);
    if (d.days.has(date)) return 'done';
    return p && p.items.length ? 'miss' : '';
  };
  const recalc = () => {
    updateStan((s) => ({ ...s, overrides: Object.fromEntries(Object.entries(s.overrides).filter(([k]) => k < today)) }));
    setConfirm(false);
    toast('Przeliczono plan od dziś.');
  };

  return (
    <div className="page wide plan-page">
      <div className="row-between">
        <h1 className="ptitle">Plan</h1>
        <button type="button" className={`btn ${editing ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setEditing((e) => !e)}>
          {editing ? 'Gotowe' : 'Edytuj'}
        </button>
      </div>
      <SyncBanner />
      <PacksBanner />
      <PhaseBar />
      <WeekBlocks />
      <div className="stack">
        <div className="row-between">
          <IconButton icon="wstecz" label="Poprzedni tydzień" onClick={() => { setWs(addDays(ws, -7)); setSel(addDays(ws, -7)); }} disabled={ws <= weekStart(today)} />
          <span style={{ fontWeight: 650 }}>{fmtRange(days[0], days[6])}</span>
          <IconButton icon="dalej" label="Następny tydzień" onClick={() => { setWs(addDays(ws, 7)); setSel(addDays(ws, 7)); }} disabled={addDays(ws, 7) > lastPlan} />
        </div>
        <div className="week-strip only-phone" role="list" aria-label="Dni tygodnia">
          {days.map((date) => (
            <button
              key={date}
              type="button"
              role="listitem"
              className={date === today ? 'today' : undefined}
              aria-current={!editing && date === sel ? 'true' : undefined}
              onClick={() => (editing ? document.getElementById(`dzien-${date}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : setSel(date))}
              aria-label={fmtWeekdayDay(date)}
            >
              <span>{SHORT[weekday(date)]}</span>
              <span className="tnum">{Number(date.slice(8))}</span>
              <span className={`st ${dot(date)}`} />
            </button>
          ))}
        </div>
        {editing ? (
          <div>
            <button type="button" className="btn btn-secondary" onClick={() => setConfirm(true)}>
              Przelicz plan od dziś
            </button>
          </div>
        ) : null}
      </div>
      {d.packsLoading && !d.plan.days.some((x) => x.items.length) ? (
        <div className="card">
          <p className="muted">Ładowanie zadań…</p>
        </div>
      ) : d.plan.days.length === 0 ? (
        <Empty text="Plan pojawi się, gdy włączysz przedmioty w ustawieniach." action={{ label: 'Otwórz ustawienia', run: () => (window.location.hash = '#ustawienia') }} />
      ) : wide && !editing ? (
        <div className="week7">
          {days.map((date) => (
            <DayColumn key={date} date={date} plan={byDate.get(date)} onAdd={() => setAdding(date)} />
          ))}
        </div>
      ) : !wide && !editing ? (
        <div className="plan-days">
          <DayCard date={days.includes(sel) ? sel : days[0]} plan={byDate.get(days.includes(sel) ? sel : days[0])} editing={false} onAdd={() => setAdding(days.includes(sel) ? sel : days[0])} onSwap={(item) => setSwap({ date: sel, item })} />
        </div>
      ) : (
        <div className={`plan-days week-grid${editing ? ' editing' : ''}`}>
          {days.map((date) => (
            <DayCard key={date} date={date} plan={byDate.get(date)} editing={editing} onAdd={() => setAdding(date)} onSwap={(item) => setSwap({ date, item })} />
          ))}
        </div>
      )}
      {adding ? <AddSheet date={adding} onClose={() => setAdding(null)} /> : null}
      {swap ? <SwapSheet date={swap.date} item={swap.item} onClose={() => setSwap(null)} /> : null}
      {confirm ? (
        <Confirm title="Przeliczyć plan od dziś?" text="Twoje ręczne zmiany w przyszłych dniach zostaną zastąpione." ok="Przelicz" onOk={recalc} onCancel={() => setConfirm(false)} />
      ) : null}
    </div>
  );
}
