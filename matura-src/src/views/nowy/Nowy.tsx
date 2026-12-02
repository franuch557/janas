// "Jedno na raz": a trial look with one big thing on each screen.
// Uses the same store, plan and task screens as the classic look.

import { useState, type CSSProperties, type ReactNode } from 'react';
import { SUBJECTS, subjectDef, type PlanItem, type SubjectId } from '../../model';
import { useStore } from '../../store/AppStore';
import type { AppTask } from '../../store/derived';
import { topicsFor } from '../../data/taxonomy';
import { addDays, capitalize, dayName, diffDays, fmtDayMonth, weekday } from '../../logic/dates';
import { count, dni, zadan } from '../../logic/format';
import { taskRef } from '../../logic/planner';
import { go, type NowyTab, type Route } from '../../ui/router';
import { Icon } from '../../ui/icons';
import { PacksBanner, SyncBanner } from '../Start';
import { flowFor, itemTitle, openItem, shortTopic } from '../planParts';
import { setNewLook } from './look';
import { pickTasks, weakestTopic } from './pick';

const NAV: [NowyTab, string][] = [
  ['dzis', 'Dziś'],
  ['cwicz', 'Ćwicz'],
  ['plan', 'Plan'],
  ['postep', 'Postęp'],
];
const SUBJ: Record<SubjectId, string> = { 'pol-p': 'Polski', 'mat-p': 'Matematyka', 'ang-p': 'Angielski', 'mat-r': 'Matematyka rozszerzona' };
const ORDER: SubjectId[] = ['mat-p', 'mat-r', 'pol-p', 'ang-p'];

const tabHref = (t: NowyTab) => (t === 'dzis' ? '#nowy' : `#nowy-${t}`);

/** Which tab is lit for a classic screen opened inside the new frame. */
function tabOf(route: Route): NowyTab | null {
  if (route.name === 'nowy') return route.tab === 'dzialy' ? 'cwicz' : route.tab;
  if (route.name === 'start') return 'dzis';
  if (route.name === 'plan') return 'plan';
  if (route.name === 'postep' || route.name === 'mapa-pamieci') return 'postep';
  if (route.name === 'ustawienia') return null;
  return 'cwicz';
}

export function NowyShell({ route, children, toasts }: { route: Route; children: ReactNode; toasts: ReactNode }) {
  const { data, today } = useStore();
  const own = route.name === 'nowy' || route.name === 'start';
  const next = SUBJECTS.filter((s) => data.stan.enabled[s.id] && s.examDate >= today).sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
  const active = tabOf(route);
  const exit = () => {
    setNewLook(false);
    go('#start');
  };
  return (
    <div className="nw">
      <header className="nw-top">
        <a href="#nowy" className="nw-brand">
          Matura 2027
        </a>
        <nav className="nw-nav" aria-label="Nawigacja główna">
          {NAV.map(([t, label]) => (
            <a key={t} href={tabHref(t)} aria-current={active === t ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        {next ? (
          <span className="nw-days tnum" title={`${next.name}, ${fmtDayMonth(next.examDate)}`}>
            {dni(diffDays(next.examDate, today))}
          </span>
        ) : null}
        <a href="#ustawienia" className="nw-ico" aria-label="Ustawienia" title="Ustawienia">
          <Icon name="ustawienia" />
        </a>
      </header>
      <main className={own ? 'nw-body' : 'nw-body nw-old'} id="tresc" tabIndex={-1}>
        {own ? (
          <div className="empty-collapse nw-banners">
            <SyncBanner />
            <PacksBanner />
          </div>
        ) : null}
        {route.name === 'ustawienia' ? (
          <button type="button" className="nw-link" onClick={exit}>
            Wróć do starego wyglądu
          </button>
        ) : null}
        {own ? children : <div className="nw-paper">{children}</div>}
      </main>
      {toasts}
    </div>
  );
}

function Today() {
  const { d, today, setFlow } = useStore();
  const [list, setList] = useState(false);
  const items = d.todayPlan?.items ?? [];
  const work = items.filter((i) => i.kind !== 'korepetycje');
  const open = work.filter((i) => !d.doneOf(today, i));
  const cur = open.find((i) => i.kind !== 'przegląd') ?? open[0];
  const minutes = open.reduce((a, i) => a + i.minutes, 0);
  const start = (it: PlanItem) => {
    setFlow(flowFor(today, items));
    openItem(it, d);
  };
  const five = (
    <button type="button" className="nw-link" onClick={() => go('#piec-minut')}>
      Mam tylko 5 minut
    </button>
  );

  if (d.packsLoading && !work.length) return <h1 className="nw-hero" aria-busy="true">Wczytuję plan…</h1>;
  if (!cur)
    return (
      <>
        <h1 className="nw-hero">{work.length ? 'Na dziś gotowe' : 'Dziś wolne'}</h1>
        <p className="nw-lead">{work.length ? `${count(work.length, 'rzecz zrobiona', 'rzeczy zrobione', 'rzeczy zrobionych')}. Seria: ${dni(d.streak)}.` : 'W planie nic nie ma. Możesz odpocząć albo zrobić coś krótkiego.'}</p>
        <a className="nw-go" href="#nowy-cwicz">
          {work.length ? 'Ćwicz dalej' : 'Poćwicz'}
        </a>
        {five}
      </>
    );

  const full = itemTitle(cur, d);
  const [, prefix, rest] = full.match(/^(Teoria|Ćwiczenie): (.*)$/) ?? [null, null, full];
  const title = cur.kind === 'diagnoza' ? 'Sprawdź, co umiesz' : capitalize(rest ?? full);
  const left = open.length - 1;
  const kicker = [subjectDef(cur.subjectId)?.name, cur.kind === 'diagnoza' ? 'diagnoza' : prefix?.toLowerCase()].filter(Boolean).join(', ');
  return (
    <>
      <div className="nw-steps" role="img" aria-label={`Zrobione ${work.length - open.length} z ${work.length}`}>
        {work.map((i) => (
          <i key={i.ref} className={d.doneOf(today, i) ? 'on' : i === cur ? 'now' : undefined} />
        ))}
      </div>
      {list ? (
        <div className="nw-white nw-list">
          {work.map((i) => {
            const done = !!d.doneOf(today, i);
            return (
              <button type="button" key={i.ref} className={`nw-row${done ? ' done' : ''}`} onClick={() => start(i)}>
                <span className="grow">
                  {itemTitle(i, d)}
                  <small>{subjectDef(i.subjectId)?.name}</small>
                </span>
                <span className="tnum">{done ? 'zrobione' : `${i.minutes} min`}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <p className="nw-kicker">{kicker}</p>
          <h1 className={`nw-hero${title.length > 34 ? ' long' : ''}`} lang="pl">
            {title}
          </h1>
          <p className="nw-lead">
            {cur.minutes} min.{left > 0 ? ` Potem jeszcze ${count(left, 'rzecz', 'rzeczy', 'rzeczy')}, razem ${minutes} min.` : ' To ostatnia rzecz na dziś.'}
          </p>
        </>
      )}
      <button type="button" className="nw-go" onClick={() => start(cur)}>
        {open.length < work.length ? 'Dalej' : 'Zacznij'}
      </button>
      <div className="nw-links">
        {five}
        <button type="button" className="nw-link" onClick={() => setList((x) => !x)} aria-expanded={list}>
          {list ? 'Ukryj listę' : 'Cały plan na dziś'}
        </button>
      </div>
    </>
  );
}

function useStartSet() {
  const { d, today, setFlow, toast } = useStore();
  return (tasks: AppTask[]) => {
    const set = pickTasks(tasks, (id) => d.records.has(id));
    if (!set.length) return toast('Tu nie ma jeszcze zadań do rozwiązania.');
    setFlow({ date: today, refs: set.map((t) => taskRef(t.id)) });
    go({ name: 'zadanie', id: set[0].id });
  };
}

const MORE: [string, string][] = [
  ['#arkusze', 'Arkusze'],
  ['#fiszki', 'Fiszki'],
  ['#lektury', 'Lektury'],
  ['#teoria', 'Teoria'],
  ['#powtorki', 'Powtórki'],
  ['#bledy', 'Moje błędy'],
  ['#sprawdzian', 'Sprawdzian mieszany'],
  ['#dziesiec-minut', '10 minut'],
  ['#tramwaj', 'W tramwaju'],
  ['#ustny', 'Ustny polski'],
  ['#ustny-angielski', 'Ustny angielski'],
  ['#wzory', 'Wzory'],
  ['#motywy', 'Motywy'],
  ['#notatki', 'Moje notatki'],
  ['#zadania', 'Wszystkie zadania'],
];

function Practice({ subject }: { subject: SubjectId }) {
  const { d, data } = useStore();
  const startSet = useStartSet();
  const ids = ORDER.filter((id) => data.stan.enabled[id] || id === subject);
  return (
    <>
      <h1 className="nw-ttl">Co ćwiczysz?</h1>
      <div className="nw-pick" role="group" aria-label="Przedmiot" style={{ ['--n' as string]: ids.length }}>
        {ids.map((id) => {
          const all = d.available[id];
          const done = all.filter((t) => d.records.has(t.id)).length;
          return (
            <button key={id} type="button" aria-pressed={id === subject} onClick={() => go({ name: 'nowy', tab: 'cwicz', subject: id }, true)} style={{ ['--t' as string]: `var(--nw-${id})` } as CSSProperties}>
              {SUBJ[id]}
              <small className="tnum">{d.packsLoading ? 'wczytuję…' : `${done} z ${all.length} zadań`}</small>
            </button>
          );
        })}
      </div>
      <button type="button" className="nw-go" onClick={() => startSet(d.available[subject])} disabled={d.packsLoading}>
        Losuj 5 zadań
      </button>
      <div className="nw-links">
        <a className="nw-link" href={`#nowy-dzialy-${subject}`}>
          Wybierz dział sam
        </a>
      </div>
      <h2 className="nw-sub">Coś innego</h2>
      <div className="nw-more">
        {MORE.map(([h, label]) => (
          <a key={h} href={h}>
            {label}
          </a>
        ))}
      </div>
    </>
  );
}

function Topics({ subject }: { subject: SubjectId }) {
  const { d } = useStore();
  const startSet = useStartSet();
  const s = subjectDef(subject)!;
  const rows = topicsFor(s.family, s.level)
    .map((tp) => ({ id: tp.id, tasks: d.available[subject].filter((t) => t.topics.includes(tp.id)), w: d.weights[subject][tp.id] ?? 0 }))
    .filter((r) => r.tasks.length)
    .sort((a, b) => b.w - a.w);
  return (
    <>
      <h1 className="nw-ttl">{SUBJ[subject]}</h1>
      <p className="nw-note">Najczęstsze na maturze są na górze.</p>
      <div className="nw-white nw-list">
        {rows.map((r) => {
          const essays = r.tasks.every((t) => t.essay);
          return (
            <button key={r.id} type="button" className="nw-row" onClick={() => (essays ? go({ name: 'zadania', subject, topic: r.id }) : startSet(r.tasks))}>
              <span className="grow">{shortTopic(r.id)}</span>
              <span className="tnum">
                {r.tasks.filter((t) => d.records.has(t.id)).length} z {r.tasks.length}
              </span>
            </button>
          );
        })}
        {!rows.length ? <p>{d.packsLoading ? 'Wczytuję zadania…' : 'Brak zadań w tym przedmiocie.'}</p> : null}
      </div>
      <div className="nw-links">
        <a className="nw-link" href={`#nowy-cwicz-${subject}`}>
          Wróć
        </a>
        <a className="nw-link" href={`#zadania-${subject}`}>
          Pełna lista zadań
        </a>
      </div>
    </>
  );
}

function summary(items: PlanItem[]): string {
  const by = new Map<string, number>();
  for (const i of items) {
    const k = i.subjectId ? SUBJ[i.subjectId] : i.kind === 'fiszki' ? 'Fiszki' : 'Inne';
    by.set(k, (by.get(k) ?? 0) + 1);
  }
  return [...by].map(([k, n]) => (n > 1 ? `${k} (${n})` : k)).join(', ');
}

function PlanTab() {
  const { d, today } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  return (
    <>
      <h1 className="nw-ttl">Najbliższe 7 dni</h1>
      <div className="nw-white nw-list">
        {days.map((date) => {
          const work = (d.plan.days.find((x) => x.date === date)?.items ?? []).filter((i) => i.kind !== 'korepetycje');
          const min = work.reduce((a, i) => a + i.minutes, 0);
          const head = (
            <>
              <span className="nw-day">{date === today ? 'Dziś' : capitalize(dayName(weekday(date)))}</span>
              <span className="grow">{work.length ? summary(work) : 'wolne'}</span>
              <span className="tnum nw-min">{work.length ? `${min} min` : ''}</span>
            </>
          );
          if (!work.length)
            return (
              <div key={date} className="nw-row off">
                {head}
              </div>
            );
          return (
            <details key={date} className={date === today ? 'today' : undefined}>
              <summary className="nw-row">{head}</summary>
              {work.map((i) => (
                <button type="button" key={i.ref} className={`nw-row in${d.doneOf(date, i) ? ' done' : ''}`} onClick={() => openItem(i, d)}>
                  <span className="grow">{itemTitle(i, d)}</span>
                  <span className="tnum">{i.minutes} min</span>
                </button>
              ))}
            </details>
          );
        })}
      </div>
      <a className="nw-go" href="#plan">
        Zmień plan
      </a>
    </>
  );
}

function ProgressTab() {
  const { d, data } = useStore();
  const startSet = useStartSet();
  const weak = weakestTopic(d, data.stan.enabled);
  const on = ORDER.filter((id) => data.stan.enabled[id]);
  const toDiag = on.find((id) => d.forecast[id].pct == null && !d.diagnosed.has(id) && d.diagnosis[id].enough);
  return (
    <>
      <h1 className="nw-ttl">Prognoza na maj</h1>
      <div className="nw-white nw-bars">
        {on.map((id) => {
          const f = d.forecast[id];
          const goal = data.stan.targets?.[id];
          return (
            <a key={id} href={`#postep-${id}`} className="nw-bar" style={{ ['--t' as string]: `var(--nw-${id})` } as CSSProperties}>
              <span className="nw-bar-h">
                <span>{SUBJ[id]}</span>
                <span className="tnum">{f.pct != null ? `${f.pct}%` : 'jeszcze brak'}</span>
              </span>
              <span className="nw-track" aria-hidden="true">
                <i style={{ width: `${f.pct ?? 0}%` }} />
                {goal != null ? <u style={{ left: `clamp(0px, calc(${goal}% - 2px), calc(100% - 4px))` }} /> : null}
              </span>
              <small>{goal != null ? `Cel: ${goal}%` : 'Ustaw cel'}</small>
            </a>
          );
        })}
      </div>
      {weak ? (
        <>
          <button type="button" className="nw-go" onClick={() => startSet(d.available[weak.subject].filter((t) => t.topics.includes(weak.topic)))}>
            Popraw najsłabszy dział
          </button>
          <p className="nw-note">
            {SUBJ[weak.subject]}: {shortTopic(weak.topic)}
          </p>
        </>
      ) : toDiag ? (
        <a className="nw-go" href={`#diagnoza-${toDiag}`}>
          Sprawdź, co umiesz
        </a>
      ) : (
        <a className="nw-go" href="#nowy-cwicz">
          Poćwicz
        </a>
      )}
      <div className="nw-links">
        <a className="nw-link" href="#postep">
          Dokładny postęp
        </a>
      </div>
      <p className="nw-note">
        Seria: {dni(d.streak)}. Razem {zadan(d.records.size)} z wynikiem.
      </p>
    </>
  );
}

export function NowyView({ tab, subject }: { tab: NowyTab; subject: SubjectId | null }) {
  const { data } = useStore();
  const s = subject ?? ORDER.find((id) => data.stan.enabled[id]) ?? 'mat-p';
  if (tab === 'cwicz') return <Practice subject={s} />;
  if (tab === 'dzialy') return <Topics subject={s} />;
  if (tab === 'plan') return <PlanTab />;
  if (tab === 'postep') return <ProgressTab />;
  return <Today />;
}

/** Subject that gives the screen its colour. */
export function useScreenSubject(route: Route): SubjectId {
  const { d, data, today } = useStore();
  const def: SubjectId = 'mat-r';
  if (route.name === 'zadanie' || route.name === 'wypracowanie') return d.tasks.get(route.id)?.subjectId ?? def;
  if (route.name === 'arkusz') return d.examById.get(route.examId)?.subjectId ?? def;
  if (route.name === 'nowy' && (route.tab === 'cwicz' || route.tab === 'dzialy')) return route.subject ?? ORDER.find((id) => data.stan.enabled[id]) ?? def;
  if (route.name === 'start' || (route.name === 'nowy' && route.tab === 'dzis')) {
    const work = (d.todayPlan?.items ?? []).filter((i) => i.kind !== 'korepetycje' && !d.doneOf(today, i));
    return (work.find((i) => i.kind !== 'przegląd') ?? work[0])?.subjectId ?? def;
  }
  if ('subject' in route && route.subject) return route.subject;
  if (['lektury', 'lektura', 'ustny', 'ustny-pytanie', 'ustny-egzamin', 'motywy', 'plan-wypracowania'].includes(route.name)) return 'pol-p';
  if (route.name === 'ustny-angielski') return 'ang-p';
  if (route.name === 'wzory') return 'mat-p';
  return def;
}
