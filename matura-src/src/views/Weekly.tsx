// Raport tygodniowy na Starcie („Twój tydzień”) i historia w Postępie.

import { useStore } from '../store/AppStore';
import { reportWeekFor, weakTopics, weeklyPrompt, weeklyReport, type WeeklyReport } from '../logic/weekly';
import { weekGoalMinutes } from '../logic/milestones';
import { weekday } from '../logic/dates';
import { go } from '../ui/router';
import { addDays, fmtRange } from '../logic/dates';
import { fmtHours, zadan } from '../logic/format';
import { AiStatus, useAi, useAiCall } from '../ui/ai';
import { shortTopic } from './planParts';

export function ReportBody({ r }: { r: WeeklyReport }) {
  const diff = r.pct != null && r.prevPct != null ? r.pct - r.prevPct : null;
  return (
    <div className="stack-2">
      <p className="tnum">
        {zadan(r.tasks)}, {fmtHours(r.sec)} nauki
        {r.pct != null ? `, wynik ${r.pct}%` : ''}
        {diff != null ? ` (${diff >= 0 ? '+' : ''}${diff} p.p. wobec poprzedniego tygodnia)` : ''}
      </p>
      {r.better.length ? <p className="small">Lepiej: {r.better.map((b) => shortTopic(b.topic)).join(', ')}.</p> : null}
      {r.worse.length ? <p className="small">Gorzej: {r.worse.map((b) => shortTopic(b.topic)).join(', ')}.</p> : null}
      {r.changes.length ? <p className="small muted">W następnym tygodniu plan da {r.changes.join(', ')}.</p> : null}
    </div>
  );
}

function useSummary(week: string, r: WeeklyReport) {
  const { data, updateData } = useStore();
  const call = useAiCall();
  const ask = async () => {
    const text = await call.run(async (s, o) => (await s(weeklyPrompt(r, shortTopic), { signal: o.signal, onText: o.onText, modelTier: 'quick', cache: { gcTime: 86_400_000 } })).text);
    if (text) updateData((d) => ({ ...d, reports: { ...d.reports, [week]: { week, seen: d.reports[week]?.seen ?? false, summary: text, at: Date.now() } } }));
  };
  return { call, ask, summary: data.reports[week]?.summary ?? null };
}

export function WeeklyCard() {
  const { data, d, today, updateData } = useStore();
  const ai = useAi();
  const week = reportWeekFor(today);
  const r = week ? weeklyReport(d.active.results, d.active.sessions, week, shortTopic) : null;
  const { call, ask, summary } = useSummary(week ?? '', r ?? ({} as WeeklyReport));
  if (!week || !r || r.tasks === 0 || data.reports[week]?.seen) return null;
  return (
    <section className="card stack" aria-label="Twój tydzień">
      <div className="row-between">
        <h2>Twój tydzień</h2>
        <span className="small muted">{fmtRange(week, addDays(week, 6))}</span>
      </div>
      <ReportBody r={r} />
      {weekday(today) === 0 ? <NextWeek week={week} r={r} /> : null}
      {summary ? <p>{summary}</p> : null}
      {call.busy && call.text ? <p>{call.text}</p> : null}
      <AiStatus call={call} streaming />
      <div className="row">
        {ai.available && !summary ? (
          <button type="button" className="btn btn-secondary" onClick={() => void ask()} disabled={call.busy}>
            Podsumowanie od Claude’a
          </button>
        ) : null}
        <button type="button" className="btn btn-quiet" onClick={() => updateData((x) => ({ ...x, reports: { ...x.reports, [week]: { week, seen: true, summary: x.reports[week]?.summary ?? null, at: Date.now() } } }))}>
          Zamknij raport
        </button>
      </div>
    </section>
  );
}

/** Historia raportów (ostatnie tygodnie z nauką). */
export function ReportHistory() {
  const { d, data, today } = useStore();
  const weeks: string[] = [];
  const cur = reportWeekFor(today) ?? addDays(today, -7);
  for (let i = 0; i < 8; i++) weeks.push(addDays(cur.slice(0, 10), -7 * i));
  const reports = weeks
    .map((w) => ({ w, r: weeklyReport(d.active.results, d.active.sessions, w, shortTopic) }))
    .filter((x) => x.r.tasks > 0);
  if (!reports.length) return null;
  return (
    <section className="stack">
      <h2>Raporty tygodniowe</h2>
      {reports.map(({ w, r }) => (
        <details key={w} className="card">
          <summary style={{ fontWeight: 650, cursor: 'pointer', minHeight: 32 }}>{fmtRange(w, addDays(w, 6))}</summary>
          <div style={{ marginTop: 8 }} className="stack-2">
            <ReportBody r={r} />
            {data.reports[w]?.summary ? <p>{data.reports[w]!.summary}</p> : null}
          </div>
        </details>
      ))}
    </section>
  );
}

/** Niedziela: co poprawić i jak wygląda kolejny tydzień w planie (bez Claude'a). */
function NextWeek({ week, r }: { week: string; r: WeeklyReport }) {
  const { d, data, today } = useStore();
  const weak = weakTopics(d.active.results, week);
  const goal = weekGoalMinutes(data.stan.dayMinutes, data.stan.weekGoal);
  const min = Math.round(r.sec / 60);
  const next = d.plan.days.filter((x) => x.date > today && x.date <= addDays(today, 7));
  const items = next.flatMap((x) => x.items);
  const mins = items.reduce((a, i) => a + i.minutes, 0);
  const mocks = next.filter((x) => x.items.some((i) => i.kind === 'arkusz'));
  const reviews = items.filter((i) => i.kind === 'powtórka').length;
  return (
    <div className="stack-2 next-week">
      <h3 style={{ margin: 0 }}>Co poprawić</h3>
      <ul className="small" style={{ margin: 0, paddingLeft: '1.25rem' }}>
        {goal ? <li>{min >= goal ? `Cel tygodnia osiągnięty (${min} z ${goal} min).` : `Do celu tygodnia zabrakło ${goal - min} min. Spróbuj dołożyć 15 minut w 2–3 dni.`}</li> : null}
        {weak.map((w) => (
          <li key={`${w.subj}-${w.topic}`}>
            {shortTopic(w.topic)}: {w.pct}% w tym tygodniu.{' '}
            <button type="button" className="linkbtn" onClick={() => go(w.subj === 'mat-p' || w.subj === 'mat-r' ? { name: 'cwiczenie', subject: w.subj, topic: w.topic, goal: true } : { name: 'zadania', subject: w.subj, topic: w.topic })}>
              Ćwicz
            </button>
          </li>
        ))}
        {!weak.length ? <li>Żaden temat nie spadł poniżej 70%. Tak trzymaj.</li> : null}
      </ul>
      <h3 style={{ margin: '8px 0 0' }}>Kolejny tydzień</h3>
      <p className="small tnum" style={{ margin: 0 }}>
        {items.length ? `${items.length} pozycji w planie, ok. ${String(Math.round(mins / 6) / 10).replace('.', ',')} h` : 'Plan na kolejny tydzień jest pusty.'}
        {mocks.length ? `, arkusz: ${mocks.map((x) => new Date(x.date + 'T12:00').toLocaleDateString('pl-PL', { weekday: 'long' })).join(', ')}` : ''}
        {reviews ? `, ${reviews} powtórek` : ''}.
      </p>
    </div>
  );
}
