// Style B "Gra": the default look. Heavy rounded type, day progress, rings on subject tiles,
// chunky pressable cards and buttons, strong subject colours. Same look on phone and desktop
// (desktop adds a sidebar and two columns). Uses the same store, plan and task screens as the classic look.

import { type CSSProperties, type ReactNode } from 'react';
import { SUBJECTS, subjectDef, type PlanItem, type SubjectId } from '../../model';
import { useStore } from '../../store/AppStore';
import type { AppTask } from '../../store/derived';
import { topicsFor } from '../../data/taxonomy';
import { addDays, capitalize, dayName, diffDays, fmtDayMonth, weekday } from '../../logic/dates';
import { count, dni, zadan } from '../../logic/format';
import { taskRef } from '../../logic/planner';
import { FORECAST_MIN_RESULTS } from '../../logic/mastery';
import { go, type NowyTab, type Route } from '../../ui/router';
import { Icon } from '../../ui/icons';
import { PacksBanner, SyncBanner } from '../Start';
import { flowFor, itemTitle, openItem, shortTopic } from '../planParts';
import { setNewLook } from './look';
import { pickTasks, weakestTopic } from './pick';

const NAV: [NowyTab, string, string][] = [
  ['dzis', 'Dziś', 'start'],
  ['cwicz', 'Ćwicz', 'zadania'],
  ['plan', 'Plan', 'plan'],
  ['postep', 'Postęp', 'postep'],
];
const SUBJ: Record<SubjectId, string> = { 'pol-p': 'Polski', 'mat-p': 'Mat. podstawowa', 'ang-p': 'Angielski', 'mat-r': 'Mat. rozszerzona' };
const ORDER: SubjectId[] = ['mat-p', 'mat-r', 'pol-p', 'ang-p'];
const kol = (id: SubjectId | null | undefined) => ({ ['--k' as string]: id ? `var(--b-${id})` : 'var(--b-akcent)' }) as CSSProperties;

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

const TITLE: Record<NowyTab, string> = { dzis: 'Matura 2027', cwicz: 'Ćwicz', dzialy: 'Ćwicz', plan: 'Plan', postep: 'Postęp' };

export function NowyShell({ route, children, toasts }: { route: Route; children: ReactNode; toasts: ReactNode }) {
  const { data, d, today } = useStore();
  const own = route.name === 'nowy' || route.name === 'start';
  const next = SUBJECTS.filter((s) => data.stan.enabled[s.id] && s.examDate >= today).sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
  const active = tabOf(route);
  const exit = () => {
    setNewLook(false);
    go('#start');
  };
  return (
    <div className="nw">
      <nav className="nw-dol" aria-label="Nawigacja główna">
        <a href="#nowy" className="nw-marka">
          Matura 2027
        </a>
        {NAV.map(([t, label, icon]) => (
          <a key={t} href={tabHref(t)} aria-current={active === t ? 'page' : undefined}>
            <Icon name={icon as never} size={22} />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <div className="nw-kol">
        <header className="nw-gora">
          <b>{active ? TITLE[active] : 'Matura 2027'}</b>
          <span className="nw-chipy">
            {d.streak > 0 ? (
              <span className="nw-chip ogien" title="Seria dni nauki">
                <Icon name="ogien" size={16} />
                <span className="tnum">{d.streak}</span>
              </span>
            ) : null}
            {next ? (
              <span className="nw-chip tnum" title={`${next.name}, ${fmtDayMonth(next.examDate)}`}>
                {dni(diffDays(next.examDate, today))}
              </span>
            ) : null}
            <a href="#ustawienia" className="nw-ico" aria-label="Ustawienia" title="Ustawienia">
              <Icon name="ustawienia" size={20} />
            </a>
          </span>
        </header>
        <main className={own ? 'nw-tresc' : 'nw-tresc nw-old'} id="tresc" tabIndex={-1}>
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
      </div>
      {toasts}
    </div>
  );
}

function kindText(i: PlanItem): string {
  const map: Partial<Record<PlanItem['kind'], string>> = {
    teoria: 'teoria',
    fiszki: 'fiszki',
    wypracowanie: 'wypracowanie',
    'plan-wypracowania': 'plan wypracowania',
    diagnoza: 'diagnoza',
    arkusz: 'arkusz',
    przegląd: 'przegląd',
  };
  return map[i.kind] ?? 'zadanie';
}

function SubjectTiles() {
  const { d, data } = useStore();
  const on = ORDER.filter((id) => data.stan.enabled[id]);
  return (
    <section className="nw-sekcja">
      <h2>Twoje przedmioty</h2>
      <div className="nw-kafle">
        {on.map((id) => {
          const f = d.forecast[id];
          const done = d.available[id].filter((t) => d.records.has(t.id)).length;
          return (
            <a key={id} className="nw-kafel" href={`#nowy-cwicz-${id}`} style={{ ...kol(id), ['--p' as string]: f.pct ?? 0 } as CSSProperties}>
              <span>{SUBJ[id]}</span>
              <b className="tnum">{f.pct != null ? `${f.pct}%` : '?'}</b>
              <small>{f.pct != null ? 'prognoza' : d.diagnosed.has(id) || done ? `${zadan(done)} zrobione` : 'po diagnozie'}</small>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function Today() {
  const { d, today, setFlow } = useStore();
  const items = d.todayPlan?.items ?? [];
  const work = items.filter((i) => i.kind !== 'korepetycje');
  const open = work.filter((i) => !d.doneOf(today, i));
  const cur = open.find((i) => i.kind !== 'przegląd') ?? open[0];
  const minutes = open.reduce((a, i) => a + i.minutes, 0);
  const doneN = work.length - open.length;
  const start = (it: PlanItem) => {
    setFlow(flowFor(today, items));
    openItem(it, d);
  };
  const five = (
    <button type="button" className="nw-link" onClick={() => go('#piec-minut')}>
      Mam tylko 5 minut
    </button>
  );
  const date = `${capitalize(dayName(weekday(today)))}, ${fmtDayMonth(today)}`;

  if (d.packsLoading && !work.length)
    return (
      <div className="nw-naglowek">
        <h1 aria-busy="true">Wczytuję plan…</h1>
      </div>
    );

  const head = (
    <>
      <div className="nw-naglowek">
        <p className="nw-cicho">{date}</p>
        <h1>{cur ? `Na dziś ${minutes} min` : work.length ? 'Na dziś gotowe' : 'Dziś wolne'}</h1>
      </div>
      {work.length ? (
        <div className="nw-postep" role="img" aria-label={`Zrobione ${doneN} z ${work.length}`}>
          <div className="nw-postep-r">
            <span>Plan na dziś</span>
            <span className="tnum">
              {doneN} z {work.length} zrobione
            </span>
          </div>
          <div className="nw-postep-bar">
            <i style={{ width: `${(doneN / work.length) * 100}%` }} />
          </div>
        </div>
      ) : null}
    </>
  );

  if (!cur)
    return (
      <div className="nw-dzis">
        <div className="nw-stos">
          {head}
          <section className="nw-teraz" style={kol(null)}>
            <h2>{work.length ? 'Dobra robota' : 'W planie nic nie ma'}</h2>
            <p className="nw-cicho">{work.length ? `${count(work.length, 'rzecz zrobiona', 'rzeczy zrobione', 'rzeczy zrobionych')}. Seria: ${dni(d.streak)}.` : 'Możesz odpocząć albo zrobić coś krótkiego.'}</p>
            <a className="nw-btn jasny pelny" href="#nowy-cwicz">
              {work.length ? 'Ćwicz dalej' : 'Poćwicz'}
            </a>
          </section>
          {five}
        </div>
        <div className="nw-stos">
          <SubjectTiles />
        </div>
      </div>
    );

  const full = itemTitle(cur, d);
  const [, , rest] = full.match(/^(Teoria|Ćwiczenie): (.*)$/) ?? [null, null, full];
  const title = cur.kind === 'diagnoza' ? 'Sprawdź, co umiesz' : capitalize(rest ?? full);
  const left = open.length - 1;
  const others = work.filter((i) => i !== cur);
  return (
    <div className="nw-dzis">
      <div className="nw-stos">
        {head}
        <section className="nw-teraz" aria-label="Teraz" style={kol(cur.subjectId)}>
          <span className="nw-etyk">
            {[subjectDef(cur.subjectId)?.name, kindText(cur)].filter(Boolean).join(', ')}
          </span>
          <h2 lang="pl">{title}</h2>
          <p className="nw-cicho">
            {cur.minutes} min.{left > 0 ? ` Potem jeszcze ${count(left, 'rzecz', 'rzeczy', 'rzeczy')}.` : ' To ostatnia rzecz na dziś.'}
          </p>
          <button type="button" className="nw-btn jasny pelny" onClick={() => start(cur)}>
            {doneN ? 'Dalej' : 'Zacznij'}
          </button>
        </section>
        {others.length ? (
          <section className="nw-sekcja">
            <h2>Potem</h2>
            <ul className="nw-lista">
              {others.map((i) => {
                const done = !!d.doneOf(today, i);
                return (
                  <li key={i.ref} className={done ? 'zrobione' : undefined} style={kol(i.subjectId)}>
                    <button type="button" onClick={() => start(i)}>
                      <span className={`nw-kolko${done ? ' pelne' : ''}`} aria-hidden="true" />
                      <span>
                        <span className="tytul">{itemTitle(i, d)}</span>
                        <span className="pod">
                          {i.subjectId ? <b>{SUBJ[i.subjectId]}</b> : null}
                          {i.subjectId ? ', ' : ''}
                          {kindText(i)}
                        </span>
                      </span>
                      <span className="czas tnum">{done ? 'gotowe' : `${i.minutes} min`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
      <div className="nw-stos">
        <SubjectTiles />
        {five}
      </div>
    </div>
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
  const s = subjectDef(subject)!;
  const all = d.available[subject];
  const doneAll = all.filter((t) => d.records.has(t.id)).length;
  const weak = weakestTopic(d, { ...data.stan.enabled, [subject]: true } as Record<SubjectId, boolean>);
  const rows = topicsFor(s.family, s.level)
    .map((tp) => {
      const tasks = all.filter((t) => t.topics.includes(tp.id));
      return { id: tp.id, tasks, done: tasks.filter((t) => d.records.has(t.id)).length, w: d.weights[subject][tp.id] ?? 0 };
    })
    .filter((r) => r.tasks.length)
    .sort((a, b) => b.w - a.w);
  return (
    <div className="nw-stos" style={kol(subject)}>
      <div className="nw-zakladki" role="tablist" aria-label="Przedmiot">
        {ids.map((id) => {
          const a = d.available[id];
          const n = a.filter((t) => d.records.has(t.id)).length;
          return (
            <button key={id} type="button" role="tab" aria-selected={id === subject} style={kol(id)} onClick={() => go({ name: 'nowy', tab: 'cwicz', subject: id }, true)}>
              {SUBJ[id]}
              <small className="tnum">{d.packsLoading ? '…' : `${n}/${a.length}`}</small>
            </button>
          );
        })}
      </div>
      <section className="nw-podsum nw-karta">
        <div>
          <b className="tnum">{doneAll}</b>
          <span>z {zadan(all.length)} zrobione</span>
        </div>
        <button type="button" className="nw-btn" onClick={() => startSet(all)} disabled={d.packsLoading}>
          Losuj 5 zadań
        </button>
      </section>
      <section className="nw-sekcja">
        <h2>Działy</h2>
        <p className="nw-cicho">Najczęstsze na maturze są na górze.</p>
        <ul className="nw-dzialy nw-karta">
          {rows.map((r) => {
            const essays = r.tasks.every((t) => t.essay);
            const isWeak = weak?.subject === subject && weak.topic === r.id;
            return (
              <li key={r.id}>
                <button type="button" onClick={() => (essays ? go({ name: 'zadania', subject, topic: r.id }) : startSet(r.tasks))}>
                  <span className="nazwa">{isWeak ? <span className="nw-zakresl">{shortTopic(r.id)}</span> : shortTopic(r.id)}</span>
                  <span className="ile tnum">
                    {r.done}/{r.tasks.length}
                  </span>
                  <span className="nw-pasek" aria-hidden="true">
                    <i style={{ width: `${(r.done / r.tasks.length) * 100}%` }} />
                  </span>
                  {isWeak ? <span className="uwaga">Najsłabszy dział</span> : null}
                </button>
              </li>
            );
          })}
          {!rows.length ? <li className="nw-cicho">{d.packsLoading ? 'Wczytuję zadania…' : 'Brak zadań w tym przedmiocie.'}</li> : null}
        </ul>
        <a className="nw-link" href={`#zadania-${subject}`}>
          Pełna lista zadań
        </a>
      </section>
      <section className="nw-sekcja">
        <h2>Coś innego</h2>
        <div className="nw-wiecej">
          {MORE.map(([h, label]) => (
            <a key={h} href={h} className="nw-karta">
              {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function PlanTab() {
  const { d, today } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  return (
    <div className="nw-stos">
      <div className="nw-naglowek">
        <h1>Najbliższe 7 dni</h1>
        <p className="nw-cicho">Kliknij dzień, żeby zobaczyć, co w nim jest.</p>
      </div>
      <div className="nw-dni">
        {days.map((date) => {
          const work = (d.plan.days.find((x) => x.date === date)?.items ?? []).filter((i) => i.kind !== 'korepetycje');
          const min = work.reduce((a, i) => a + i.minutes, 0);
          const subs = [...new Set(work.map((i) => i.subjectId).filter((x): x is SubjectId => !!x))];
          const head = (
            <>
              <span className="nw-dzien">{date === today ? 'Dziś' : capitalize(dayName(weekday(date)))}</span>
              <span className="nw-kropki" aria-hidden="true">
                {subs.map((s) => (
                  <i key={s} style={kol(s)} />
                ))}
              </span>
              <span className="grow nw-cicho">{work.length ? count(work.length, 'rzecz', 'rzeczy', 'rzeczy') : 'wolne'}</span>
              <span className="tnum nw-min">{work.length ? `${min} min` : ''}</span>
            </>
          );
          if (!work.length)
            return (
              <div key={date} className="nw-karta nw-dzien-w off">
                <div className="nw-dzien-h">{head}</div>
              </div>
            );
          return (
            <details key={date} className="nw-karta nw-dzien-w" open={date === today}>
              <summary className="nw-dzien-h">{head}</summary>
              <ul className="nw-lista plaska">
                {work.map((i) => {
                  const done = !!d.doneOf(date, i);
                  return (
                    <li key={i.ref} className={done ? 'zrobione' : undefined} style={kol(i.subjectId)}>
                      <button type="button" onClick={() => openItem(i, d)}>
                        <span className={`nw-kolko${done ? ' pelne' : ''}`} aria-hidden="true" />
                        <span>
                          <span className="tytul">{itemTitle(i, d)}</span>
                          <span className="pod">{i.subjectId ? <b>{SUBJ[i.subjectId]}</b> : kindText(i)}</span>
                        </span>
                        <span className="czas tnum">{i.minutes} min</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
      <a className="nw-btn pelny" href="#plan">
        Zmień plan
      </a>
    </div>
  );
}

function StudyCalendar() {
  const { d, today } = useStore();
  // 10 weeks, Monday first, columns are weeks
  const end = addDays(today, 6 - ((weekday(today) + 6) % 7));
  const start = addDays(end, -69);
  const cells = Array.from({ length: 70 }, (_, i) => addDays(start, i));
  const total = [...d.days].filter((x) => x >= start && x <= today).length;
  return (
    <section className="nw-sekcja">
      <h2>Ostatnie 10 tygodni</h2>
      <div className="nw-kalendarz nw-karta">
        <div className="nw-kal" role="img" aria-label={`${total} dni nauki w ostatnich 10 tygodniach`}>
          {cells.map((c) => (
            <i key={c} className={c > today ? 'potem' : d.days.has(c) ? 'on' : undefined} />
          ))}
        </div>
        <div className="nw-seria">
          <span>
            <b className="tnum">{d.streak}</b> dni z rzędu
          </span>
          <span>
            <b className="tnum">{total}</b> dni nauki
          </span>
        </div>
      </div>
    </section>
  );
}

function ProgressTab() {
  const { d, data } = useStore();
  const startSet = useStartSet();
  const weak = weakestTopic(d, data.stan.enabled);
  const on = ORDER.filter((id) => data.stan.enabled[id]);
  const toDiag = on.find((id) => d.forecast[id].pct == null && !d.diagnosed.has(id) && d.diagnosis[id].enough);
  const weakM = weak ? d.mastery[weak.subject][weak.topic]?.value : null;
  return (
    <div className="nw-dwie">
      <div className="nw-stos">
        <div className="nw-naglowek">
          <h1>Prognoza na maj</h1>
          <p className="nw-cicho">Pas to przedział, w którym najpewniej będzie twój wynik. Kreska to cel.</p>
        </div>
        <div className="nw-wyniki">
          {on.map((id) => {
            const f = d.forecast[id];
            const goal = data.stan.targets?.[id];
            const need = Math.max(0, FORECAST_MIN_RESULTS - f.results);
            const filled = Math.round(((FORECAST_MIN_RESULTS - need) / FORECAST_MIN_RESULTS) * 5);
            return (
              <a key={id} href={`#postep-${id}`} className="nw-wynik nw-karta" style={kol(id)}>
                <span className="nw-etyk">{SUBJ[id]}</span>
                {f.pct != null && f.low != null && f.high != null ? (
                  <>
                    <b className="tnum">
                      {f.low}–{f.high}%
                    </b>
                    <span className="nw-skala" aria-hidden="true">
                      <span className="zakres" style={{ left: `${f.low}%`, width: `${Math.max(2, f.high - f.low)}%` }} />
                      {goal != null ? <span className="cel" style={{ left: `calc(${goal}% - 1px)` }} /> : null}
                    </span>
                    <small>{goal != null ? (f.pct >= goal ? `cel ${goal}%, jest dobrze` : `cel ${goal}%`) : 'ustaw cel'}</small>
                  </>
                ) : (
                  <>
                    <b className="pusto">?</b>
                    <span className="nw-babelki" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, i) => (
                        <i key={i} className={i < filled ? 'pelne' : undefined} />
                      ))}
                    </span>
                    <small>{d.diagnosis[id].enough && !d.diagnosed.has(id) ? 'zrób diagnozę' : need ? `jeszcze ${zadan(need)}` : 'za mało działów'}</small>
                  </>
                )}
              </a>
            );
          })}
        </div>
        <a className="nw-link" href="#postep">
          Postęp w każdym dziale
        </a>
      </div>
      <div className="nw-stos">
        {weak ? (
          <section className="nw-slaby nw-karta" style={kol(weak.subject)}>
            <span className="nw-etyk">Najsłabszy dział, {SUBJ[weak.subject].toLowerCase()}</span>
            <h2>
              <span className="nw-zakresl">{shortTopic(weak.topic)}</span>
            </h2>
            {weakM != null ? <p className="nw-cicho">Teraz około {Math.round(weakM * 100)}% w tym dziale.</p> : null}
            <button type="button" className="nw-btn pelny" onClick={() => startSet(d.available[weak.subject].filter((t) => t.topics.includes(weak.topic)))}>
              Popraw ten dział
            </button>
          </section>
        ) : toDiag ? (
          <section className="nw-slaby nw-karta" style={kol(toDiag)}>
            <span className="nw-etyk">{SUBJ[toDiag]}</span>
            <h2>Sprawdź, co umiesz</h2>
            <p className="nw-cicho">Po diagnozie zobaczysz prognozę i najsłabsze działy.</p>
            <a className="nw-btn pelny" href={`#diagnoza-${toDiag}`}>
              Zacznij diagnozę
            </a>
          </section>
        ) : null}
        <StudyCalendar />
        <p className="nw-cicho">Razem {zadan(d.records.size)} z wynikiem.</p>
      </div>
    </div>
  );
}

export function NowyView({ tab, subject }: { tab: NowyTab; subject: SubjectId | null }) {
  const { data } = useStore();
  const s = subject ?? ORDER.find((id) => data.stan.enabled[id]) ?? 'mat-p';
  if (tab === 'cwicz' || tab === 'dzialy') return <Practice subject={s} />;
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
