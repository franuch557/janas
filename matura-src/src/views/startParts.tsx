// Ekran Start, wersja 6: szybkie tryby w nagłówku, boczna kolumna z rozkładem
// egzaminów, tygodniem nauki (seria z zamrożeniem jak w Duolingo) i prognozą.

import { Icon } from '../ui/icons';
import { weekGoalMinutes } from '../logic/milestones';

const fmtHm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
import { useMemo } from 'react';
import { SUBJECTS } from '../model';
import { useStore } from '../store/AppStore';
import { streakInfo, studyDays } from '../logic/events';
import { addDays, diffDays, fmtDayMonth, weekday, weekStart } from '../logic/dates';
import { mistakes, quizThisWeek } from '../logic/levels';
import { dni } from '../logic/format';
import { Progress } from '../ui/common';
import { go } from '../ui/router';

/** Krótkie nazwy w rozkładzie egzaminów (jedna linia w bocznej karcie). */
const EXAM_LABEL: Record<string, string> = { 'pol-p': 'Polski', 'mat-p': 'Matematyka', 'ang-p': 'Angielski', 'mat-r': 'Mat. rozszerzona' };

const DAY_SHORT = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb'];
const DAY_LONG = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];

/** „Sobota, 28 listopada”. */
export function fmtWeekdayLong(day: string): string {
  return `${DAY_LONG[weekday(day)]}, ${fmtDayMonth(day)}`;
}

/** Minuty nauki danego dnia (zadania poza sesjami + sesje). */
function useMinutesOn() {
  const { d } = useStore();
  return useMemo(() => {
    const sec = new Map<string, number>();
    for (const r of d.active.results) if (!r.session) sec.set(r.d, (sec.get(r.d) ?? 0) + r.sec);
    for (const s of d.active.sessions) sec.set(s.d, (sec.get(s.d) ?? 0) + s.sec);
    return (day: string) => Math.round((sec.get(day) ?? 0) / 60);
  }, [d.active.results, d.active.sessions]);
}

/** Szybkie tryby: jeden rząd przycisków zamiast kilku miejsc z „zacznij”. */
export function QuickModes() {
  const { d, today } = useStore();
  const errors = useMemo(() => mistakes(d.active.results, d.tasks).length, [d.active.results, d.tasks]);
  const quizDone = quizThisWeek(d.active.results, weekStart(today));
  return (
    <section className="card quick-card" aria-labelledby="mam-chwile">
      <h2 id="mam-chwile" className="quick-title">
        <Icon name="zegar" size={20} /> Mam chwilę
      </h2>
      <div className="quick-grid">
        <button type="button" className="qtile" style={{ ['--qc' as string]: 'var(--s-mat-p)' }} onClick={() => go('#piec-minut')}>
          <b>5 min</b>
          <span>3 zadania, pytanie z lektury i fiszki</span>
        </button>
        <button type="button" className="qtile" style={{ ['--qc' as string]: 'var(--s-mat-r)' }} onClick={() => go('#dziesiec-minut')}>
          <b>10 min</b>
          <span>6 zadań i powtórka</span>
        </button>
        <button type="button" className="qtile" style={{ ['--qc' as string]: 'var(--s-ang-p)' }} onClick={() => go({ name: 'tramwaj' })}>
          <b>W tramwaju</b>
          <span>jedno zadanie na raz</span>
        </button>
        <button type="button" className="qtile" style={{ ['--qc' as string]: 'var(--s-pol-p)' }} onClick={() => go({ name: 'bledy' })}>
          <b>Moje błędy{errors ? ` (${errors})` : ''}</b>
          <span>popraw to, co nie wyszło</span>
        </button>
        <button type="button" className={`qtile${quizDone ? '' : ' qtile-on'}`} style={{ ['--qc' as string]: 'var(--atrament)' }} onClick={() => go({ name: 'sprawdzian' })} title="Zadania z różnych działów naraz. Bez błędu w temacie = poziom „opanowany”.">
          <b>{quizDone ? 'Sprawdzian mieszany' : 'Sprawdzian tygodnia'}</b>
          <span>{quizDone ? 'zrobiony w tym tygodniu' : 'na ten tydzień'}</span>
        </button>
      </div>
    </section>
  );
}

/** Rozkład egzaminów z liczbą dni do każdego. */
export function ExamsCard() {
  const { data, today } = useStore();
  const exams = SUBJECTS.filter((s) => data.stan.enabled[s.id]).sort((a, b) => a.examDate.localeCompare(b.examDate));
  const next = exams.find((s) => s.examDate >= today);
  if (!exams.length) return null;
  const left = next ? diffDays(next.examDate, today) : 0;
  return (
    <section className="card side-card count-card" aria-labelledby="do-matury">
      <h2 id="do-matury" className="side-h">
        Do matury
      </h2>
      {next ? (
        <div className="count">
          <span className="count-n tnum">{left}</span>
          <span className="muted">
            {left === 1 ? 'dzień' : 'dni'} do: {next.name.toLowerCase()}
          </span>
        </div>
      ) : (
        <p className="muted">Egzaminy za tobą.</p>
      )}
      <ul className="exams">
        {exams.map((s) => {
          const n = diffDays(s.examDate, today);
          return (
            <li key={s.id} className={n < 0 ? 'past' : undefined}>
              <span className="ex-d">{fmtDayMonth(s.examDate)}</span>
              <span className="subj-dot" style={{ ['--sc' as string]: `var(--s-${s.id})` }} title={s.name}>
                {EXAM_LABEL[s.id] ?? s.name}
              </span>
              <span className="ex-n tnum">{n < 0 ? 'za tobą' : dni(n)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Ten tydzień: słupki minut względem celu dnia, seria i cel na dziś. */
export function WeekCard() {
  const { d, data, today } = useStore();
  const minutesOn = useMinutesOn();
  const info = useMemo(() => streakInfo(studyDays(d.active), today), [d.active, today]);
  const from = weekStart(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const goalOf = (day: string) => data.stan.dayMinutes[weekday(day)] ?? 0;
  const goal = goalOf(today);
  const min = minutesOn(today);
  const total = days.reduce((a, x) => a + minutesOn(x), 0);
  const weekGoal = weekGoalMinutes(data.stan.dayMinutes, data.stan.weekGoal);
  const label = days.map((x) => `${DAY_SHORT[weekday(x)]} ${minutesOn(x)} min`).join(', ');
  return (
    <section className="card side-card" aria-labelledby="ten-tydzien">
      <div className="row-between">
        <h2 id="ten-tydzien" className="side-h">
          Ten tydzień
        </h2>
        <span className="small tnum" style={{ color: info.days ? 'var(--seria-tekst)' : 'var(--tekst-2)', fontWeight: 600 }}>
          Seria: {dni(info.days)}
        </span>
      </div>
      <div className="week" role="img" aria-label={`Minuty nauki w tym tygodniu: ${label}`}>
        {days.map((x) => {
          const m = minutesOn(x);
          const g = goalOf(x) || 45;
          const h = Math.min(100, Math.round((m / g) * 100));
          return (
            <div key={x} className={`wk-day${x === today ? ' today' : ''}${x > today ? ' later' : ''}`}>
              <span className="wk-bar">
                <i style={{ height: `${h}%` }} />
              </span>
              <span className="wk-l">{DAY_SHORT[weekday(x)]}</span>
            </div>
          );
        })}
      </div>
      {weekGoal > 0 ? (
        <div className="wk-goal">
          <div className="row-between small">
            <span style={{ fontWeight: 600 }}>Cel tygodnia</span>
            <span className="tnum">
              {fmtHm(total)} z {fmtHm(weekGoal)}
            </span>
          </div>
          <div className="lk2-bar" aria-hidden="true">
            <i style={{ width: `${Math.min(100, Math.round((total / weekGoal) * 100))}%`, background: total >= weekGoal ? 'var(--dobrze)' : 'var(--atrament)' }} />
          </div>
          <span className="small muted">{total >= weekGoal ? 'Cel tygodnia osiągnięty.' : `Zostało ${fmtHm(weekGoal - total)}.`}</span>
        </div>
      ) : null}
      <p className="small muted tnum">
        {goal > 0
          ? min >= goal
            ? `Cel dnia osiągnięty: ${min} min.`
            : min === 0
              ? `Dziś 0 z ${goal} min. 15 minut wystarczy, żeby ${info.days ? 'utrzymać' : 'zacząć'} serię.`
              : `Dziś ${min} z ${goal} min.`
          : 'Dziś dzień wolny w planie.'}{' '}
        {info.frozen.length ? 'Jeden opuszczony dzień nie przerwał serii.' : 'Jeden opuszczony dzień w tygodniu nie przerwie serii.'}
        {total ? ` Razem w tygodniu: ${total} min.` : ''}
      </p>
    </section>
  );
}

/** Prognoza wyniku: paski dla przedmiotów po diagnozie, przycisk do diagnozy dla reszty. */
export function ForecastCard({ diagInPlan }: { diagInPlan: boolean }) {
  const { d, data } = useStore();
  const enabled = SUBJECTS.filter((s) => data.stan.enabled[s.id]);
  const toDiag = enabled.find((s) => !d.diagnosed.has(s.id) && d.diagnosis[s.id].enough);
  if (!enabled.length) return null;
  return (
    <section className="card side-card" aria-labelledby="prognoza">
      <div className="row-between">
        <h2 id="prognoza" className="side-h">
          Prognoza
        </h2>
        <button type="button" className="link-btn small" onClick={() => go('#postep')}>
          Postęp
        </button>
      </div>
      <div className="fc-list">
        {enabled.map((s) => {
          const f = d.forecast[s.id];
          return (
            <button key={s.id} type="button" className="fc-item" onClick={() => go({ name: 'postep', subject: s.id })} aria-label={`${s.name}: ${f.pct != null ? `${f.pct}%` : 'prognoza po diagnozie'}`}>
              <span className="fc-top">
                <span>{s.name}</span>
                <span className="muted tnum">{f.pct != null ? `${f.pct}%` : 'po diagnozie'}</span>
              </span>
              <Progress value={f.pct ?? 0} color={`var(--s-${s.id})`} />
            </button>
          );
        })}
      </div>
      {toDiag && !diagInPlan ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => go({ name: 'diagnoza', subject: toDiag.id })}>
          Diagnoza: {toDiag.short}
        </button>
      ) : null}
    </section>
  );
}
