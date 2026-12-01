import { useMemo, useState } from 'react';
import { SUBJECTS, subjectDef, type SubjectId } from '../model';
import { useStore } from '../store/AppStore';
import type { AppTask } from '../store/derived';
import { topicsFor } from '../data/taxonomy';
import { addDays, fmtWeekdayDay } from '../logic/dates';
import { zadan } from '../logic/format';
import { taskRef } from '../logic/planner';
import { Empty, IconButton, MoreMenu, Progress, Segmented, Sheet, SubjectTag, Tag, useMedia } from '../ui/common';
import { Icon } from '../ui/icons';
import { go } from '../ui/router';
import { AddTaskSheet } from './AddTask';
import { shortTopic, taskPlanItem, typeText, usePlanEdit } from './planParts';
import { hasTheory } from './Theory';
import { PacksBanner } from './Start';

type Kind = 'wszystkie' | 'zamknięte' | 'otwarte';

function useTaskState() {
  const { d } = useStore();
  return (t: AppTask) => {
    const r = d.records.get(t.id);
    if (!r) return { label: 'nowe', tone: undefined as undefined | 'ok' | 'warn', done: false, review: false, wrong: false };
    const last = r.history[r.history.length - 1];
    const review = r.srs.status === 'do powtórki' && last.pct < 70;
    const wrong = last.max > 0 && last.pts < last.max;
    return { label: `${last.pts} z ${last.max} pkt`, tone: review ? ('warn' as const) : ('ok' as const), done: true, review, wrong };
  };
}

function openTask(t: AppTask) {
  go(t.essay ? { name: 'wypracowanie', id: t.id } : { name: 'zadanie', id: t.id });
}

function DayPicker({ t, onClose }: { t: AppTask; onClose: () => void }) {
  const { today } = useStore();
  const edit = usePlanEdit();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  return (
    <Sheet title="Dodaj do planu" onClose={onClose}>
      <div className="stack-2">
        {days.map((dd) => (
          <button
            key={dd}
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              edit.add(dd, taskPlanItem(t), true);
              onClose();
            }}
          >
            {dd === today ? 'Dziś' : fmtWeekdayDay(dd)}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

function TaskRow({ t, onPickDay }: { t: AppTask; onPickDay: () => void }) {
  const { today, toast } = useStore();
  const edit = usePlanEdit();
  const st = useTaskState()(t);
  return (
    <div className={`li static task-row${st.done ? (st.wrong ? ' wrong' : ' ok') : ''}`}>
      <span className="task-st" aria-hidden="true" />
      <button type="button" className="li-main grow stack-2" style={{ gap: 2 }} onClick={() => openTask(t)}>
        <span className="task-row-t">{t.label}</span>
        <span className="small muted">{typeText(t)}</span>
        {t.summary && t.subjectId !== 'mat-p' && t.subjectId !== 'mat-r' ? <span className="small muted clamp2">{t.summary}</span> : null}
      </button>
      <Tag tone={st.tone}>{st.review ? 'do powtórki' : st.label}</Tag>
      <MoreMenu
        items={[
          {
            label: 'Dodaj do planu na dziś',
            run: () => {
              edit.add(today, taskPlanItem(t), true);
              toast('Dodano do planu na dziś.');
            },
          },
          { label: 'Dodaj do planu na inny dzień', run: onPickDay },
        ]}
      />
    </div>
  );
}

export function BankView({ subject, topic }: { subject: SubjectId | null; topic: string | null }) {
  const { d, data, setFlow, today } = useStore();
  const state = useTaskState();
  const wide = useMedia('(min-width: 1080px)');
  const [sort, setSort] = useState<'według arkuszy' | 'najsłabsze'>('według arkuszy');
  const [undone, setUndone] = useState(false);
  const [wrongOnly, setWrongOnly] = useState(false);
  const [kind, setKind] = useState<Kind>('wszystkie');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [pick, setPick] = useState<AppTask | null>(null);
  const filtered = undone || wrongOnly || kind !== 'wszystkie';
  const clearFilters = () => {
    setUndone(false);
    setWrongOnly(false);
    setKind('wszystkie');
  };

  const subjects = [...SUBJECTS].sort((a, b) => Number(data.stan.enabled[b.id]) - Number(data.stan.enabled[a.id]));
  const activeSubject = subjectDef(subject) ?? subjects[0];

  const topicRows = useMemo(() => {
    const list = d.available[activeSubject.id];
    const rows = topicsFor(activeSubject.family, activeSubject.level).map((tp) => {
      const tasks = list.filter((t) => t.topics.includes(tp.id));
      const doneN = tasks.filter((t) => d.records.has(t.id)).length;
      const m = d.mastery[activeSubject.id][tp.id];
      return { tp, tasks, doneN, weight: d.weights[activeSubject.id][tp.id] ?? 0, mastery: m?.value ?? null };
    });
    return rows.sort((a, b) => (sort === 'najsłabsze' ? (a.mastery ?? 2) - (b.mastery ?? 2) : b.weight - a.weight));
  }, [activeSubject, d, sort]);

  const activeTopic = topic ?? (wide ? topicRows[0]?.tp.id ?? null : null);
  const topicTasks = useMemo(() => {
    if (!activeTopic) return [];
    return d.available[activeSubject.id]
      .filter((t) => t.topics.includes(activeTopic))
      .filter((t) => {
        const st = state(t);
        if (undone && st.done) return false;
        if (wrongOnly && !st.wrong) return false;
        if (kind === 'zamknięte' && !t.auto) return false;
        if (kind === 'otwarte' && t.auto) return false;
        return true;
      })
      .sort((a, b) => b.year - a.year || a.examId.localeCompare(b.examId) || a.nr.localeCompare(b.nr, 'pl', { numeric: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSubject, activeTopic, d, undone, wrongOnly, kind]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const parts = q.split(/\s+/);
    return [...d.tasks.values()]
      .filter((t) => d.available[t.subjectId]?.includes(t))
      .filter((t) => {
        const hay = `${shortTopic(t.topics[0])} ${t.topics.map((x) => x).join(' ')} ${t.year} ${t.nr} ${t.label}`.toLowerCase();
        return parts.every((p) => (/^\d+$/.test(p) && p.length <= 2 ? t.nr === p || t.nr.startsWith(p + '.') || hay.includes(` ${p} `) : hay.includes(p)));
      })
      .slice(0, 40);
  }, [query, d]);

  const practice = () => {
    if (!activeTopic) return;
    const order = topicTasks.filter((t) => !t.essay).sort((a, b) => Number(state(a).done) - Number(state(b).done));
    const pickList = order.slice(0, 5);
    if (!pickList.length) return;
    setFlow({ date: today, refs: pickList.map((t) => taskRef(t.id)) });
    openTask(pickList[0]);
  };

  const tabs = (
    <div className="subj-tabs" role="tablist" aria-label="Przedmiot">
      {subjects.map((s) => {
        const list = d.available[s.id];
        const doneN = list.filter((t) => d.records.has(t.id)).length;
        const current = activeSubject.id === s.id;
        return (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={current}
            className="subj-tab"
            style={{ ['--sc' as string]: `var(--s-${s.id})` }}
            onClick={() => go({ name: 'zadania', subject: s.id, topic: null })}
          >
            <span className="subj-dot">{s.name}</span>
            <span className="subj-tab-n tnum">{list.length ? `${doneN} z ${list.length}` : d.packsLoading ? '…' : 'brak zadań'}</span>
          </button>
        );
      })}
    </div>
  );

  const topicsPane = (
    <div className="stack">
      <div className="row-between">
        <h2 className="pane-h">Tematy</h2>
        <Segmented label="Sortuj tematy" options={['według arkuszy', 'najsłabsze'] as const} value={sort} onChange={setSort} />
      </div>
      <div className="card flush list topic-list">
        {topicRows.map(({ tp, tasks, doneN, mastery }) => (
          <button
            type="button"
            key={tp.id}
            className="li"
            aria-current={activeTopic === tp.id ? 'true' : undefined}
            onClick={() => go({ name: 'zadania', subject: activeSubject.id, topic: tp.id })}
          >
            <div className="grow stack-2" style={{ gap: 6 }}>
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 600 }}>{shortTopic(tp.id)}</span>
                <span className="small muted tnum nowrap">
                  {doneN} z {tasks.length}
                </span>
              </div>
              {mastery != null ? (
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <div className="grow">
                    <Progress value={Math.round(mastery * 100)} color={`var(--s-${activeSubject.id})`} />
                  </div>
                  <span className="small tnum">{Math.round(mastery * 100)}%</span>
                  {mastery < 0.5 ? <Tag tone="warn">słabe</Tag> : null}
                </div>
              ) : null}
            </div>
            {!wide ? <Icon name="dalej" /> : null}
          </button>
        ))}
      </div>
      <div>
        <button type="button" className="btn btn-secondary" onClick={() => setAdding(true)}>
          Dodaj zadanie
        </button>
      </div>
    </div>
  );

  const idx = topicRows.findIndex((r) => r.tp.id === activeTopic);
  const neighbour = topicRows[(idx + 1) % Math.max(1, topicRows.length)];
  const listPane = activeTopic ? (
    <div className="stack">
      <div className="row">
        {!wide ? <IconButton icon="wstecz" label="Wróć do tematów" onClick={() => go({ name: 'zadania', subject: activeSubject.id, topic: null })} /> : null}
        <h2 className="grow pane-h">{shortTopic(activeTopic)}</h2>
        {activeSubject.family === 'matematyka' && hasTheory(activeTopic) ? (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => go({ name: 'teoria', topic: activeTopic })}>
            Teoria i przykłady
          </button>
        ) : null}
      </div>
      <div className="filters" role="group" aria-label="Filtry">
        <button type="button" className="chip" aria-pressed={undone} onClick={() => setUndone((x) => !x)}>
          Nierobione
        </button>
        <button type="button" className="chip" aria-pressed={wrongOnly} onClick={() => setWrongOnly((x) => !x)}>
          Moje błędy
        </button>
        <Segmented label="Typ zadania" options={['wszystkie', 'zamknięte', 'otwarte'] as const} value={kind} onChange={setKind} />
      </div>
      {topicTasks.length === 0 ? (
        filtered ? (
          <Empty text="Brak zadań dla tych filtrów." action={{ label: 'Wyczyść filtry', run: clearFilters }} />
        ) : d.packsLoading ? (
          <div className="card">
            <p className="muted">Ładowanie zadań…</p>
          </div>
        ) : (
          <Empty
            text="Brak zadań w tym temacie w arkuszach z lat 2023–2026."
            action={neighbour ? { label: 'Pokaż sąsiedni temat', run: () => go({ name: 'zadania', subject: activeSubject.id, topic: neighbour.tp.id }) } : undefined}
          />
        )
      ) : (
        <>
          <div className="card flush list">
            {topicTasks.map((t) => (
              <TaskRow key={t.id} t={t} onPickDay={() => setPick(t)} />
            ))}
          </div>
          {topicTasks.some((t) => !t.essay) ? (
            <div className="practice-bar">
              <span className="small muted">{zadan(topicTasks.length)}</span>
              <button type="button" className="btn btn-primary" onClick={practice}>
                Ćwicz ten temat
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  ) : null;

  return (
    <div className="page wide bank-page">
      <div className="row-between">
        <h1 className="ptitle">Zadania</h1>
        <span className="grow" />
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => go({ name: 'teoria', topic: null })}>
          Teoria
        </button>
        {activeSubject.id === 'pol-p' && data.stan.enabled['pol-p'] ? (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => go('#ustny')}>
            Ustny polski
          </button>
        ) : null}
        <IconButton icon={searching ? 'zamknij' : 'szukaj'} label={searching ? 'Zamknij wyszukiwanie' : 'Szukaj zadań'} onClick={() => { setSearching((s) => !s); setQuery(''); }} />
      </div>
      <PacksBanner />
      {(activeSubject.id === 'mat-p' || activeSubject.id === 'mat-r') && !searching ? (
        <section className="card ox-cta">
          <span className="grow">
            <b>Karta wzorów: który wzór?</b>
            <br />
            <span className="small muted">10 krótkich sytuacji z zadań. Uczysz się, w którym dziale karty CKE szukać wzoru.</span>
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => go('#wzory')}>
            Ćwicz
          </button>
        </section>
      ) : null}
      {activeSubject.id === 'ang-p' && !searching ? (
        <section className="card ox-cta">
          <span className="grow">
            <b>Matura ustna z angielskiego</b>
            <br />
            <span className="small muted">Cały egzamin w układzie CKE albo ćwiczenie pytań. Głos czyta pytania, nagrywasz odpowiedź.</span>
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => go('#ustny-angielski')}>
            <Icon name="mikrofon" size={18} /> Ćwicz
          </button>
        </section>
      ) : null}
      {activeSubject.id === 'pol-p' && !searching ? (
        <section className="card ox-cta">
          <span className="grow">
            <b>Wypracowanie krok po kroku</b>
            <br />
            <span className="small muted">Szybki plan w 15 minut: teza, lektury pasujące do tematu, kontekst i wniosek.</span>
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => go('#plan-wypracowania')}>
            Szybki plan
          </button>
        </section>
      ) : null}
      {searching ? (
        <div className="stack">
          <div className="field">
            <label htmlFor="q">Szukaj po temacie, roku i numerze</label>
            <input id="q" className="input" autoFocus placeholder="np. logarytmy albo 2024 9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {query.trim() ? (
            searchResults.length ? (
              <div className="card flush list">
                {searchResults.map((t) => (
                  <button type="button" className="li" key={t.id} onClick={() => openTask(t)}>
                    <SubjectTag id={t.subjectId} />
                    <span className="grow">
                      <span style={{ fontWeight: 600 }}>{t.label}</span>
                      <br />
                      <span className="small muted">{shortTopic(t.topics[0])}, {typeText(t)}</span>
                    </span>
                    <Icon name="dalej" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted">Brak zadań dla „{query.trim()}”.</p>
            )
          ) : null}
        </div>
      ) : (
        <>
          {tabs}
          {wide ? (
            <div className="bank two">
              {topicsPane}
              {listPane ?? <div />}
            </div>
          ) : (
            <div className="bank">{listPane ?? topicsPane}</div>
          )}
        </>
      )}
      {adding ? <AddTaskSheet subject={activeSubject.id} topic={activeTopic} onClose={() => setAdding(false)} /> : null}
      {pick ? <DayPicker t={pick} onClose={() => setPick(null)} /> : null}
    </div>
  );
}
