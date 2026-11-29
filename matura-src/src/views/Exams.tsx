import { useEffect, useState } from 'react';
import { SUBJECTS, subjectDef, type Session } from '../model';
import { newId, useStore } from '../store/AppStore';
import { examLabel, examMinutes, examPartIds, examTasks, partName, pointSum, type CkeExam } from '../logic/cke';
import { newSession } from '../logic/session';
import { pct, scoreExam } from '../logic/scoring';
import { zadan } from '../logic/format';
import { capitalize, fmtDayMonth, fmtWeekdayDay } from '../logic/dates';
import { Empty, SubjectTag, Switch, Tag } from '../ui/common';
import { Icon } from '../ui/icons';
import { go, goBack } from '../ui/router';
import { ResultView, Runner, sessionTasks } from './Runner';
import { PacksBanner } from './Start';

export function examTitle(e: CkeExam, partId: string | null): string {
  const sub = subjectDef(e.subjectId)!;
  const p = partName(e, partId);
  return `${sub.name}, ${examLabel(e)}${p ? `, ${p.toLowerCase()}` : ''}`;
}

function sessionsOf(sessions: Record<string, Session>, examId: string, partId: string | null) {
  return Object.values(sessions)
    .filter((s) => s.mode === 'arkusz' && s.examId === examId && (s.partId ?? null) === (partId ?? null))
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** „Powtórz” z listy: ekran arkusza otwiera od razu start nowego podejścia. */
let repeatExam: string | null = null;

const SESSION_ORDER = ['maj', 'czerwiec', 'sierpień', 'styczeń', 'marzec', 'wrzesień', 'grudzień'];
const SESSION_HEAD: Record<string, string> = { maj: 'maj', czerwiec: 'czerwiec', 'sierpień': 'sierpień', styczeń: 'styczeń, próbna', marzec: 'marzec, próbna', wrzesień: 'wrzesień, diagn.', grudzień: 'grudzień, diagn.' };
const fmtMin = (sec: number) => (sec >= 3600 ? `${Math.floor(sec / 3600)} h ${Math.round((sec % 3600) / 60)} min` : `${Math.round(sec / 60)} min`);

/** Wynik arkusza z zapisanych sesji: ostatnie podejście do każdej części. */
function useExamResults() {
  const { d } = useStore();
  const out = new Map<string, { pts: number; max: number; sec: number; d: string; parts: number }>();
  const latest = new Map<string, (typeof d.active.sessions)[number]>();
  for (const s of d.active.sessions) {
    if (s.mode !== 'arkusz' || !s.exam) continue;
    const k = `${s.exam}|${s.part ?? ''}`;
    const prev = latest.get(k);
    if (!prev || prev.at < s.at) latest.set(k, s);
  }
  for (const s of latest.values()) {
    const r = out.get(s.exam!) ?? { pts: 0, max: 0, sec: 0, d: s.d, parts: 0 };
    r.pts += s.pts;
    r.max += s.max;
    r.sec += s.sec;
    r.parts += 1;
    if (s.d > r.d) r.d = s.d;
    out.set(s.exam!, r);
  }
  return out;
}

function ExamCell({ e, res }: { e: CkeExam; res: { pts: number; max: number; sec: number; d: string; parts: number } | undefined }) {
  const { data, d } = useStore();
  const parts = examPartIds(e);
  const running = parts.some((p) => sessionsOf(data.sessions, e.id, p).some((x) => x.status !== 'koniec'));
  const available = d.packs[e.id] === 'jest';
  const minutes = parts.reduce((a, p) => a + examMinutes(e, p), 0);
  const open = () => go({ name: 'arkusz', examId: e.id, partId: null });
  const full = res && res.parts >= parts.length;
  const p = res ? pct(res.pts, res.max) : 0;
  return (
    <div className={`ex-cell${res ? ' done' : ''}${running ? ' run' : ''}`}>
      {!available ? (
        <span className="small muted">{d.packs[e.id] === 'ladowanie' || !d.packs[e.id] ? 'ładowanie…' : 'niedostępny'}</span>
      ) : running ? (
        <button type="button" className="ex-btn primary" onClick={open}>
          Wróć
        </button>
      ) : res ? (
        <button type="button" className="ex-btn result" onClick={open} title={`${fmtDayMonth(res.d)}, ${fmtMin(res.sec)}`}>
          <span className="ex-pct tnum" style={{ color: p >= 70 ? 'var(--dobrze-tekst)' : p >= 30 ? 'var(--seria-tekst)' : 'var(--zle-tekst)' }}>
            {p}%
          </span>
          <span className="ex-sub tnum">
            {String(res.pts).replace('.', ',')} z {res.max} pkt{full ? '' : `, ${res.parts}/${parts.length} cz.`}
          </span>
          <span className="ex-sub tnum">
            {fmtDayMonth(res.d)}, {fmtMin(res.sec)}
          </span>
        </button>
      ) : (
        <button type="button" className="ex-btn" onClick={open} title={`${minutes} min, ${e.maxPoints ?? pointSum(e.tasks)} pkt`}>
          Zacznij
          <span className="ex-sub tnum">
            {minutes} min{e.audio ? ', nagrania' : ''}
          </span>
        </button>
      )}
    </div>
  );
}

function ResultsChart({ items }: { items: { label: string; pct: number }[] }) {
  if (items.length < 1) return null;
  const W = Math.max(280, items.length * 56);
  const H = 120;
  const bw = 28;
  return (
    <div className="ex-chart" role="img" aria-label={`Wyniki arkuszy: ${items.map((x) => `${x.label} ${x.pct}%`).join(', ')}`}>
      <svg viewBox={`0 0 ${W} ${H + 34}`} preserveAspectRatio="xMinYMid meet">
        {[0, 50, 100].map((g) => (
          <line key={g} x1={0} x2={W} y1={H - (H * g) / 100 + 4} y2={H - (H * g) / 100 + 4} stroke="var(--linia)" strokeWidth={1} strokeDasharray={g === 50 ? '3 4' : undefined} />
        ))}
        {items.map((x, i) => {
          const h = Math.max(2, (H * x.pct) / 100);
          const cx = 20 + i * 56;
          return (
            <g key={i}>
              <rect x={cx} y={H - h + 4} width={bw} height={h} rx={4} fill={x.pct >= 70 ? 'var(--dobrze)' : x.pct >= 30 ? 'var(--atrament)' : 'var(--zle)'} />
              <text x={cx + bw / 2} y={H - h - 2} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--tekst)">
                {x.pct}%
              </text>
              <text x={cx + bw / 2} y={H + 22} textAnchor="middle" fontSize={11} fill="var(--tekst-2)">
                {x.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ExamsView() {
  const { d, data, today } = useStore();
  useEffect(() => {
    repeatExam = null;
  }, []);
  const results = useExamResults();
  const enabled = SUBJECTS.filter((s) => data.stan.enabled[s.id]).sort((a, b) => a.examDate.localeCompare(b.examDate));
  // domyślnie przedmiot trwającego arkusza, a bez niego przedmiot z najbliższym egzaminem
  const runningSubj = Object.values(data.sessions).find((s) => s.mode === 'arkusz' && s.status !== 'koniec')?.subjectId;
  const nearest = enabled.find((s) => s.examDate >= today)?.id ?? enabled[0]?.id;
  const [subj, setSubj] = useState<string>(runningSubj ?? nearest ?? 'pol-p');
  const sub = subjectDef(subj as never) ?? enabled[0];
  const list = sub ? d.exams.filter((e) => e.complete && e.subjectId === sub.id) : [];
  const years = [...new Set(list.map((e) => e.year))].sort((a, b) => b - a);
  const cols = SESSION_ORDER.filter((x) => list.some((e) => e.session === x));
  const done = list
    .filter((e) => results.has(e.id))
    .map((e) => ({ e, r: results.get(e.id)! }))
    .sort((a, b) => a.r.d.localeCompare(b.r.d));
  const next = d.plan.days.flatMap((day) => day.items.filter((i) => i.kind === 'arkusz' && (!sub || i.subjectId === sub.id)).map((i) => ({ day, i })))[0];
  const nextExam = next?.i.examId ? d.examById.get(next.i.examId) : undefined;
  return (
    <div className="page wide exams-page">
      <h1 className="ptitle">Arkusze</h1>
      <PacksBanner />
      <div className="subj-tabs" role="tablist" aria-label="Przedmiot">
        {enabled.map((s) => {
          const all = d.exams.filter((e) => e.complete && e.subjectId === s.id);
          const n = all.filter((e) => results.has(e.id)).length;
          return (
            <button key={s.id} type="button" role="tab" aria-selected={sub?.id === s.id} className="subj-tab" style={{ ['--sc' as string]: `var(--s-${s.id})` }} onClick={() => setSubj(s.id)}>
              <span className="subj-dot">{s.name}</span>
              <span className="subj-tab-n tnum">
                {n} z {all.length} zrobione
              </span>
            </button>
          );
        })}
      </div>
      {!sub || list.length === 0 ? (
        <Empty text="Brak pełnych arkuszy dla wybranych przedmiotów." action={{ label: 'Przejdź do zadań', run: () => go('#zadania') }} />
      ) : (
        <>
          <div className="ex-top">
            {next && nextExam ? (
              <section className="card ex-next" aria-label="Następny arkusz z planu">
                <span className="side-h">Następny arkusz z planu</span>
                <b>{examTitle(nextExam, next.i.partId)}</b>
                <span className="small muted">
                  {next.day.date === today ? 'Dziś' : capitalize(fmtWeekdayDay(next.day.date))}, {next.i.minutes} min
                </span>
                <div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => go({ name: 'arkusz', examId: nextExam.id, partId: next.i.partId })}>
                    {next.day.date === today ? 'Zacznij teraz' : 'Zacznij wcześniej'}
                  </button>
                </div>
              </section>
            ) : null}
            <section className="card ex-res" aria-label="Wyniki arkuszy">
              <div className="row-between">
                <span className="side-h">Twoje wyniki</span>
                {done.length ? <span className="small muted tnum">średnio {Math.round(done.reduce((a, x) => a + pct(x.r.pts, x.r.max), 0) / done.length)}%</span> : null}
              </div>
              {done.length ? (
                <ResultsChart items={done.map(({ e, r }) => ({ label: `${String(e.year).slice(2)} ${e.session.slice(0, 3)}`, pct: pct(r.pts, r.max) }))} />
              ) : (
                <p className="small muted">Po pierwszym arkuszu zobaczysz tu wykres wyników kolejnych arkuszy.</p>
              )}
            </section>
          </div>
          <div className="ex-table-wrap">
            <table className="ex-table">
              <thead>
                <tr>
                  <th scope="col">Rok</th>
                  {cols.map((c) => (
                    <th scope="col" key={c}>
                      {SESSION_HEAD[c] ?? c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {years.map((y) => (
                  <tr key={y}>
                    <th scope="row" className="tnum">
                      {y}
                    </th>
                    {cols.map((c) => {
                      const e = list.find((x) => x.year === y && x.session === c);
                      return <td key={c}>{e ? <ExamCell e={e} res={results.get(e.id)} /> : <span className="ex-none" aria-label="brak arkusza">–</span>}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted">Kliknij wynik, żeby zobaczyć szczegóły i powtórzyć arkusz. Arkusze sprzed 2023 roku są w starej formule.</p>
        </>
      )}
    </div>
  );
}

/** Ekran arkusza: wybór części, ekran przed startem, arkusz w trakcie albo wynik. */
export function ExamView({ examId, partId }: { examId: string; partId: string | null }) {
  const { d, data, putSession, today } = useStore();
  const [timed, setTimed] = useState(true);
  const [strict, setStrict] = useState(false);
  const [view, setView] = useState<'auto' | 'start'>(() => (repeatExam === examId ? 'start' : 'auto'));
  const e = d.examById.get(examId);
  if (!e) {
    return (
      <Focus title="Arkusz">
        <Empty text={d.packsLoading ? 'Ładowanie zadań…' : 'Nie znaleziono tego arkusza.'} action={{ label: 'Przejdź do arkuszy', run: () => go('#arkusze') }} />
      </Focus>
    );
  }
  const parts = examPartIds(e);
  if (partId == null && parts.length > 1) {
    return (
      <Focus title={examTitle(e, null)}>
        <div className="page" style={{ maxWidth: 640, margin: 0 }}>
          <h1>{examTitle(e, null)}</h1>
          <p className="muted">Arkusz ma dwie części. Możesz je robić w różne dni.</p>
          <div className="stack">
            {parts.map((p) => {
              const ss = sessionsOf(data.sessions, e.id, p);
              const done = ss.find((s) => s.status === 'koniec');
              const run = ss.find((s) => s.status !== 'koniec');
              const sc = done ? scoreExam(sessionTasks(done, d.tasks), done.answers) : null;
              return (
                <div className="card task-card" key={p}>
                  <div className="title">{partName(e, p)}</div>
                  <span className="small muted">
                    {examMinutes(e, p)} min, {pointSum(examTasks(e, p))} pkt, {zadan(examTasks(e, p).length)}
                  </span>
                  {sc ? (
                    <span className="tnum" style={{ fontWeight: 650 }}>
                      Wynik: {sc.pts} z {sc.max}, {pct(sc.pts, sc.max)}%
                    </span>
                  ) : null}
                  <div className="foot" style={{ justifyContent: 'flex-start' }}>
                    <button type="button" className={`btn ${run ? 'btn-primary' : 'btn-secondary'}`} onClick={() => go({ name: 'arkusz', examId: e.id, partId: p })}>
                      {run ? 'Wróć do arkusza' : done ? 'Zobacz wynik' : 'Zacznij'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Focus>
    );
  }
  const pid = partId ?? parts[0];
  const ss = sessionsOf(data.sessions, e.id, pid);
  const running = ss.find((s) => s.status !== 'koniec');
  const done = ss.find((s) => s.status === 'koniec');
  const title = examTitle(e, pid);
  if (running) return <Runner sessionId={running.id} title={title} />;
  if (done && view === 'auto') {
    return (
      <>
        <ResultView s={done} tasks={sessionTasks(done, d.tasks)} title={title} />
        <div className="actionbar">
          <div className="inner" style={{ maxWidth: 760 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setView('start')}>
              Powtórz arkusz
            </button>
          </div>
        </div>
      </>
    );
  }
  const tasks = examTasks(e, pid);
  const minutes = examMinutes(e, pid);
  const available = d.packs[e.id] === 'jest';
  const start = () => {
    repeatExam = null;
    const now = Date.now();
    const s = newSession({
      id: newId('arkusz'),
      mode: 'arkusz',
      subjectId: e.subjectId,
      examId: e.id,
      partId: pid,
      taskIds: tasks.map((t) => t.id),
      limitMs: timed || strict ? minutes * 60_000 : null,
      strict,
      planDate: today,
      now,
    });
    putSession(s);
  };
  return (
    <Focus title={title}>
      <div className="page" style={{ maxWidth: 640, margin: 0 }}>
        <div className="stack">
          <SubjectTag id={e.subjectId} long />
          <h1>{title}</h1>
          <p className="tnum">
            {minutes} min, {zadan(tasks.length)}, {pointSum(tasks)} pkt
          </p>
          <p>Odpowiedzi zobaczysz po zakończeniu. Możesz wracać do zadań.{e.audio ? ' Każde nagranie zawiera oba odczytania, jak na egzaminie.' : ''} Otwarte zadania rozwiązujesz na kartce i oceniasz po zakończeniu.</p>
        </div>
        <div className="card flush list">
          <label className="li static switch-row">
            <span className="grow">
              <span style={{ fontWeight: 600 }}>Jak na maturze</span>
              <br />
              <span className="small muted">{minutes} min bez pauzy: czas leci także po wyjściu z aplikacji. Bez podpowiedzi i teorii do końca, wynik i omówienie dopiero po oddaniu.</span>
            </span>
            <Switch checked={strict} onChange={setStrict} label="Jak na maturze" />
          </label>
          {!strict ? (
            <label className="li static switch-row">
              <span className="grow" style={{ fontWeight: 600 }}>
                Odliczaj czas
              </span>
              <Switch checked={timed} onChange={setTimed} label="Odliczaj czas" />
            </label>
          ) : null}
        </div>
        {!available ? <p className="muted">Zadania tego arkusza jeszcze się wczytują.</p> : null}
        <div>
          <button type="button" className="btn btn-primary btn-phone-block" onClick={start} disabled={!available || tasks.length === 0}>
            Zacznij arkusz
          </button>
        </div>
        {done ? <Tag>Masz już wynik z tego arkusza; nowy zapis go nie usuwa.</Tag> : null}
      </div>
    </Focus>
  );
}

export function Focus({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="focus">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={goBack}>
            <Icon name="zamknij" />
          </button>
          <span className="where">{title}</span>
        </div>
      </header>
      <div className="focus-body">{children}</div>
    </div>
  );
}
