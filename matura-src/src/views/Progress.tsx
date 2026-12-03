import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { SUBJECTS, subjectDef, type SubjectId } from '../model';
import { useStore } from '../store/AppStore';
import { topicsFor } from '../data/taxonomy';
import { addDays, diffDays, fmtDayMonth, weekStart } from '../logic/dates';
import { forecast, masteryMap, mockInputs, subjectPrior } from '../logic/mastery';
import { fmtHours, fmtNum, plural, slow, zadan } from '../logic/format';
import { pct } from '../logic/scoring';
import { taskRef } from '../logic/planner';
import { examLabel, partName } from '../logic/cke';
import { Empty, IconButton, Tag } from '../ui/common';
import { activeNotes } from '../logic/memory';
import { ReportHistory } from './Weekly';
import { MilestonesSection } from './milestonesParts';
import { TargetSlider } from '../ui/TargetSlider';
import { byLostPoints, bySlowness, topicLosses } from '../logic/losses';
import { go } from '../ui/router';
import { shortTopic } from './planParts';
import { topicLevel } from '../logic/levels';
import { TARGET_OPTIONS, targetTopics } from '../logic/tiers';
import { levelInfo } from '../logic/levels';
import { generatorsFor } from '../logic/variants';
import { Tape } from './Start';
import { MATH_SKILLS } from '../data/skills';
import { skillView, type SkillRating, type SkillWord } from '../logic/skillRating';


interface Point {
  date: string;
  pct: number;
  big: boolean;
}

function ForecastChart({ points, subject }: { points: Point[]; subject: SubjectId }) {
  // viewBox w rzeczywistej szerokości wykresu: podpisy mają zawsze 12 px
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 220;
  const L = 36;
  const R = 16;
  const T = 12;
  const B = 28;
  if (points.length < 2) return null;
  const first = points[0].date;
  const span = Math.max(1, diffDays(points[points.length - 1].date, first));
  const x = (d: string) => L + ((W - L - R) * diffDays(d, first)) / span;
  const y = (p: number) => T + ((H - T - B) * (100 - p)) / 100;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.pct).toFixed(1)}`).join(' ');
  const last = points[points.length - 1];
  return (
    <div className="chart" ref={box} role="img" aria-label={`Prognoza od ${fmtDayMonth(first)} do ${fmtDayMonth(last.date)}: teraz ${last.pct}%.`}>
      <svg viewBox={`0 0 ${W} ${H}`}>
        {[0, 20, 40, 60, 80, 100].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} stroke="var(--linia)" strokeWidth={1} />
            <text x={L - 6} y={y(g) + 4} textAnchor="end" fontSize={12} fill="var(--tekst-2)">
              {g}%
            </text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(30)} y2={y(30)} stroke="var(--tekst-2)" strokeDasharray="4 4" strokeWidth={1} />
        <path d={path} fill="none" stroke={`var(--s-${subject})`} strokeWidth={2.5} strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(p.date)} cy={y(p.pct)} r={p.big ? 6 : 3.5} fill={`var(--s-${subject})`} stroke="var(--powierzchnia)" strokeWidth={1.5} />
        ))}
        <text x={x(last.date)} y={y(last.pct) - 10} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--tekst)">
          {last.pct}%
        </text>
        <text x={L} y={H - 8} fontSize={12} fill="var(--tekst-2)">
          {fmtDayMonth(first)}
        </text>
        <text x={W - R} y={H - 8} fontSize={12} textAnchor="end" fill="var(--tekst-2)">
          {fmtDayMonth(last.date)}
        </text>
      </svg>
    </div>
  );
}

export function ProgressView({ subject }: { subject: SubjectId | null }) {
  const { d, data, today, setFlow, updateData } = useStore();
  const enabled = SUBJECTS.filter((s) => data.stan.enabled[s.id]);
  const busiest = [...enabled].sort((a, b) => d.active.results.filter((r) => r.subj === b.id).length - d.active.results.filter((r) => r.subj === a.id).length)[0];
  const [sel, setSel] = useState<SubjectId>(subject ?? busiest?.id ?? 'mat-p');
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const isMath = sel === 'mat-p' || sel === 'mat-r';
  const sub = subjectDef(sel)!;
  const tasksDone = new Set(d.active.results.map((r) => r.task)).size;
  const fc = d.forecast[sel];
  const topics = topicsFor(sub.family, sub.level);

  const points = useMemo<Point[]>(() => {
    const res = d.active.results.filter((r) => r.subj === sel);
    if (!res.length) return [];
    const ses = d.active.sessions.filter((s) => s.subj === sel);
    const dates = new Set<string>();
    const firstDay = [...res.map((r) => r.d)].sort()[0];
    for (let w = weekStart(firstDay); w <= today; w = addDays(w, 7)) dates.add(addDays(w, 6) > today ? today : addDays(w, 6));
    for (const s of ses) dates.add(s.d);
    const out: Point[] = [];
    for (const dt of [...dates].sort()) {
      const m = masteryMap(d.active.results, sel, topics.map((t) => t.id), dt);
      const diagnosed = ses.some((s) => s.mode === 'diagnoza' && s.d <= dt);
      const f = forecast(d.weights[sel], m, diagnosed, { prior: subjectPrior(d.active.results, sel, dt), mocks: mockInputs(d.active.sessions.filter((x) => x.d <= dt), sel, dt) });
      if (f.pct != null) out.push({ date: dt, pct: f.pct, big: ses.some((s) => s.d === dt) });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, sel, today]);

  const topicRows = topics
    .map((t) => ({ t, w: d.weights[sel][t.id] ?? 0, m: d.mastery[sel][t.id] }))
    .sort((a, b) => b.w * (1.5 - (a.m?.value ?? 0.5)) - a.w * (1.5 - (b.m?.value ?? 0.5)));

  const review = [...d.records.entries()]
    .map(([id, r]) => ({ t: d.tasks.get(id), r, last: r.history[r.history.length - 1] }))
    .filter((x) => x.t && x.t.subjectId === sel && x.last.pct < 70 && !x.t.essay)
    .sort((a, b) => a.last.pct - b.last.pct);

  const history = d.active.sessions.filter((s) => s.subj === sel).sort((a, b) => b.at - a.at);
  const essays = data.essays.filter((e) => e.subjectId === sel).sort((a, b) => b.updatedAt - a.updatedAt);

  const repeat = () => {
    const list = review.slice(0, 5).map((x) => x.t!);
    if (!list.length) return;
    setFlow({ date: today, refs: list.map((t) => taskRef(t.id)) });
    go({ name: 'zadanie', id: list[0].id });
  };

  const notes = activeNotes(data.memory, sel);

  const levels = topicRows.map(({ t, m }) => {
    const info = levelInfo(d.active.results, sel, t.id, m?.value ?? null, today, m?.confidence);
    return { t, m, level: info.level, info };
  });
  const levelCount = (l: string) => levels.filter((x) => x.level === l).length;
  const minutes = d.studySec >= 3600 ? `${fmtHours(d.studySec)}` : `${Math.round(d.studySec / 60)} min`;

  return (
    <div className="page wide progress-page">
      <div className="row-between">
        <h1 className="ptitle">Postęp</h1>
        <span className="grow" />
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => go('#mapa-pamieci')}>
          Mapa pamięci
        </button>
      </div>
      <div className="subj-tabs" role="tablist" aria-label="Przedmiot">
        {enabled.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={sel === s.id} className="subj-tab" style={{ ['--sc' as string]: `var(--s-${s.id})` }} onClick={() => setSel(s.id)}>
            <span className="subj-dot">{s.name}</span>
            <span className="subj-tab-n tnum">{d.forecast[s.id].pct != null ? `prognoza ${d.forecast[s.id].pct}%` : 'bez prognozy'}</span>
          </button>
        ))}
      </div>
      <div className="pg-top">
        <section className="card stack" aria-label="Prognoza">
          <div className="row-between" style={{ alignItems: 'flex-end' }}>
            <div>
              <h2 className="side-h">Prognoza wyniku</h2>
              <p className="small muted">{sub.name}</p>
            </div>
            {fc.pct != null ? <span className="pg-big tnum">{fc.pct}%</span> : null}
          </div>
          {fc.pct != null && fc.low != null && fc.high != null ? (
            <p className="small muted tnum" style={{ margin: 0 }}>
              Prawdopodobny przedział: {fc.low}–{fc.high}%.{' '}
              {fc.parts
                ? `Działy z wynikami: ${fc.parts.topicsWithData} z ${fc.parts.topicsTotal} (pozostałe liczę z poziomu ogólnego: ${fc.parts.prior}%)${fc.parts.mocks ? `, arkusze próbne: ${fc.parts.mocks} (średnio ${fc.parts.mockPct}%)` : ', bez arkuszy próbnych'}. Uwzględniam też zgadywanie w zadaniach zamkniętych, zapominanie i podpowiedzi.`
                : ''}
              {fc.parts?.calibration && fc.parts.calibration.n >= 2
                ? ` Sprawdzenie na ${fc.parts.calibration.n} arkuszach próbnych: prognoza myliła się średnio o ${fc.parts.calibration.mae} pkt proc.${Math.abs(fc.parts.calibration.bias) >= 5 ? (fc.parts.calibration.bias > 0 ? ', zwykle zaniżała wynik' : ', zwykle zawyżała wynik') : ''}${fc.parts.widened ? ', więc przedział jest szerszy' : ''}.`
                : fc.parts?.mocks === 1
                  ? ' Po drugim arkuszu próbnym sprawdzę, jak trafna jest ta prognoza.'
                  : ''}
            </p>
          ) : null}
          {fc.pct != null ? (
            points.length >= 2 ? (
              <ForecastChart points={points} subject={sel} />
            ) : (
              <p className="muted small">Wykres pojawi się po kolejnym tygodniu nauki.</p>
            )
          ) : (
            <div className="stack-2">
              <p>Zrób diagnozę, żeby zobaczyć prognozę.</p>
              {d.diagnosis[sel].enough ? (
                <div>
                  <button type="button" className="btn btn-primary" onClick={() => go({ name: 'diagnoza', subject: sel })}>
                    Zacznij diagnozę
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </section>
        <TargetCard subject={sel} forecastPct={fc.pct} />
      </div>
      {tasksDone === 0 && history.length === 0 ? (
        <Empty secondary text="Tu zobaczysz serię, liczbę zadań i czas nauki po pierwszym zadaniu." action={{ label: 'Zacznij naukę', run: () => go('#start') }} />
      ) : (
        <div className="pg-stats">
          <div>
            <b className="tnum">{d.streak}</b>
            <span>{d.streak === 1 ? 'dzień serii' : 'dni serii'}</span>
          </div>
          <div>
            <b className="tnum">{tasksDone}</b>
            <span>{plural(tasksDone, 'zadanie z wynikiem', 'zadania z wynikiem', 'zadań z wynikiem')}</span>
          </div>
          <div>
            <b className="tnum">{minutes}</b>
            <span>nauki razem</span>
          </div>
        </div>
      )}

      <section className="stack" aria-labelledby="tematy">
        <div className="row-between" style={{ flexWrap: 'wrap' }}>
          <h2 id="tematy" className="pane-h">
            Tematy
          </h2>
          <div className="lv-legend small">
            {(['nowy', 'poznany', 'ćwiczony', 'opanowany'] as const).map((l) => (
              <span key={l} className={`lv-key lv-${l === 'ćwiczony' ? 'cwiczony' : l}`}>
                {l} <span className="muted tnum">{levelCount(l)}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="topic-tiles">
          {levels.map(({ t, m, level, info }) => (
            <Fragment key={t.id}>
            <button
              type="button"
              className={`tt-tile lv-${level === 'ćwiczony' ? 'cwiczony' : level}${m?.value != null && m.value < 0.5 ? ' weak' : ''}`}
              style={{ ['--sc' as string]: `var(--s-${sel})` }}
              onClick={() => (isMath ? setOpenTopic(openTopic === t.id ? null : t.id) : go({ name: 'zadania', subject: sel, topic: t.id }))}
              aria-expanded={isMath ? openTopic === t.id : undefined}
              aria-label={`${shortTopic(t.id)}: ${level}${m?.value != null ? `, ${Math.round(m.value * 100)}%` : ''}. ${info.next}`}
              title={info.next}
            >
              <span className="tt-name">{shortTopic(t.id)}</span>
              <span className="tt-foot">
                <span className="tt-lv">
                  {level}
                  {info.stale ? ' · odśwież' : ''}
                </span>
                <span className="tnum">{m?.value != null ? `${Math.round(m.value * 100)}%` : '—'}</span>
              </span>
              {m?.value != null ? (
                <span className="tt-bar">
                  <i style={{ width: `${Math.round(m.value * 100)}%` }} />
                </span>
              ) : null}
              <span className="tt-next">{info.next}</span>
            </button>
            {isMath && openTopic === t.id ? <SkillPanel subject={sel} topic={t.id} ratings={d.skills} today={today} onClose={() => setOpenTopic(null)} /> : null}
            </Fragment>
          ))}
        </div>
        <p className="small muted">
          {isMath ? 'Kliknij dział, żeby zobaczyć jego umiejętności. ' : ''}Poziom liczę z wyniku (z poprawką na zgadywanie i podpowiedzi), pewności oceny, utrwalenia (dobre wyniki w różne dni) i sprawdzianów mieszanych. Po 40 dniach bez ćwiczenia poziom spada o jeden; każda udana powtórka (co najmniej 3 dni po poprzedniej) wydłuża ten czas o połowę. {isMath ? '' : 'Kliknij temat, żeby ćwiczyć.'}
        </p>
      </section>

      <section className="card stack-2" aria-label="Aktywność">
        <h2 className="side-h">Dni nauki do matury</h2>
        <Tape />
      </section>

      <div className="pg-more">
        <details className="card pg-sec" open={review.length > 0}>
          <summary>
            <span>Do powtórki</span>
            <span className="muted tnum">{zadan(review.length)}</span>
          </summary>
          {review.length ? (
            <div className="stack">
              <div className="card flush list">
                {review.slice(0, 12).map(({ t, last }) => (
                  <button type="button" className="li" key={t!.id} onClick={() => go({ name: 'zadanie', id: t!.id })}>
                    <span className="grow">
                      <span style={{ fontWeight: 600 }}>{t!.label}</span>
                      <br />
                      <span className="small muted">{last.note ? `Notatka: ${last.note}` : shortTopic(t!.topics[0])}</span>
                    </span>
                    <Tag tone="warn">
                      {last.pts} z {last.max} pkt
                    </Tag>
                  </button>
                ))}
              </div>
              <div>
                <button type="button" className="btn btn-primary btn-phone-block" onClick={repeat}>
                  Powtórz błędy
                </button>
              </div>
            </div>
          ) : (
            <p className="muted small">Zadania z błędami pojawią się tutaj.</p>
          )}
        </details>
        <details className="card pg-sec">
          <summary>
            <span>Historia</span>
            <span className="muted tnum">{history.length + essays.length}</span>
          </summary>
          <div className="stack">
            <div className="card flush list">
              {history.map((s) => {
                const e = s.exam ? d.examById.get(s.exam) : undefined;
                const name = s.mode === 'diagnoza' ? 'Diagnoza' : `Arkusz ${e ? examLabel(e) : '(usunięty z bazy)'}${e && s.part ? `, ${partName(e, s.part)?.toLowerCase()}` : ''}`;
                return (
                  <button type="button" className="li" key={s.id} onClick={() => go(s.mode === 'diagnoza' ? { name: 'diagnoza', subject: s.subj } : { name: 'arkusz', examId: s.exam!, partId: s.part })}>
                    <span className="grow">
                      <span style={{ fontWeight: 600 }}>{name}</span>
                      <br />
                      <span className="small muted">
                        {fmtDayMonth(s.d)}, ocenione {s.graded} z {s.total}
                      </span>
                    </span>
                    <span className="tnum" style={{ fontWeight: 650 }}>
                      {fmtNum(s.pts)} z {s.max}, {pct(s.pts, s.max)}%
                    </span>
                  </button>
                );
              })}
              {essays.map((e) => (
                <div className="li static" key={e.id}>
                  <span className="grow">
                    <span style={{ fontWeight: 600 }}>{sel === 'pol-p' ? 'Wypracowanie' : 'Wypowiedź pisemna'}</span>
                    <br />
                    <span className="small muted">
                      {fmtDayMonth(e.date)}, {slow(e.words)}
                    </span>
                  </span>
                  <span className="tnum" style={{ fontWeight: 650 }}>
                    {fmtNum(e.points)} z {e.max} pkt
                  </span>
                </div>
              ))}
              {history.length + essays.length === 0 ? (
                <div className="li static">
                  <span className="muted">Tu pojawią się arkusze, diagnozy i wypracowania.</span>
                </div>
              ) : null}
            </div>
            {d.diagnosed.has(sel) ? (
              <div>
                <button type="button" className="btn btn-secondary" onClick={() => go({ name: 'diagnoza', subject: sel })}>
                  Powtórz diagnozę
                </button>
              </div>
            ) : null}
          </div>
        </details>
        <details className="card pg-sec">
          <summary>
            <span>Co mi sprawia trudność</span>
            <span className="muted tnum">{notes.length}</span>
          </summary>
          {notes.length ? (
            <div className="card flush list">
              {notes.slice(0, 20).map((n) => (
                <div className="li static" key={n.id}>
                  <span className="grow">
                    <span>{n.note}</span>
                    <br />
                    <span className="small muted">
                      {n.topic ? shortTopic(n.topic) : 'ogólnie'}, {n.type}
                      {n.count > 1 ? `, ${n.count}×` : ''}
                    </span>
                  </span>
                  <IconButton icon="kosz" label="Usuń wpis" onClick={() => updateData((x) => ({ ...x, memory: x.memory.map((m) => (m.id === n.id ? { ...m, deleted: true, at: Date.now() } : m)) }))} />
                </div>
              ))}
            </div>
          ) : (
            <p className="muted small">Tu pojawią się błędy, które powtarzają się w zadaniach.</p>
          )}
        </details>
        <details className="card pg-sec">
          <summary>
            <span>Raporty tygodniowe</span>
          </summary>
          <ReportHistory />
        </details>
        <LossesSection subject={sel} />
        <MilestonesSection />
      </div>
    </div>
  );
}

/** Cel procentowy przedmiotu: prognoza względem celu i działy, które obejmuje cel (plan matemaks). */
const WORD_CLASS: Record<SkillWord, string> = { Niesprawdzona: 'nowy', Słabo: 'slabo', Ćwiczona: 'poznany', Dobrze: 'cwiczony', Opanowana: 'opanowany' };

/** Umiejętności działu z matematyki: słowo, pasek i liczba zadań (src/logic/skillRating.ts). */
function SkillPanel({ subject, topic, ratings, today, onClose }: { subject: SubjectId; topic: string; ratings: Record<string, SkillRating>; today: string; onClose: () => void }) {
  const level = subject === 'mat-r' ? 'R' : 'P';
  const skills = MATH_SKILLS.filter((s) => s.topic === topic && (level === 'R' || s.levels !== 'R'));
  const rows = skills.map((s) => ({ s, r: ratings[s.id], v: skillView(ratings[s.id], level, today) }));
  const tested = rows.filter((x) => x.r).length;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    // show the clicked tile at the top with its panel below (scroll-margin in app.css)
    const el = ref.current;
    if (el && el.getBoundingClientRect().bottom > window.innerHeight) (el.previousElementSibling ?? el).scrollIntoView({ block: 'start' });
  }, [topic]);
  return (
    <section ref={ref} className="card sk-panel" aria-label={`Umiejętności: ${shortTopic(topic)}`}>
      <div className="row-between">
        <h3 className="sk-h">{shortTopic(topic)}</h3>
        <IconButton icon="zamknij" label="Zamknij listę umiejętności" onClick={onClose} />
      </div>
      <p className="small muted">
        Sprawdzone {tested} z {skills.length} umiejętności. Poziom liczę z wyników zadań od 2 grudnia 2026, z trudnością zadań: trudne zadanie rozwiązane dobrze liczy się bardziej.
      </p>
      <ul className="sk-list">
        {rows.map(({ s, r, v }) => (
          <li key={s.id} className={`sk-row lv-${WORD_CLASS[v.word]}`}>
            <div className="sk-top">
              <span className="sk-name">{s.name}</span>
              <span className="sk-word">
                {v.word}
                {r && v.unsure ? <span className="muted"> · mało danych</span> : null}
                {r && v.stale ? <span className="muted"> · odśwież</span> : null}
              </span>
            </div>
            <span className="tt-bar sk-bar">
              <i style={{ width: `${Math.round((v.value ?? 0) * 100)}%` }} />
            </span>
            <span className="sk-meta">
              <span className="small muted">
                {r ? `${zadan(r.attempts)}, ostatnio ${fmtDayMonth(r.last)}` : 'Planer wrzuci zadanie, żeby to sprawdzić.'}
                {s.levels === 'R' ? ' · rozszerzenie' : ''}
              </span>
              <a className="sk-link small" href={`#teoria-${topic}/${s.id}`} aria-label={`Lekcja: ${s.name}`}>
                Lekcja
              </a>
            </span>
          </li>
        ))}
      </ul>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => go({ name: 'zadania', subject, topic })}>
          Zadania z działu
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => go(`#teoria-${topic}`)}>
          Teoria
        </button>
      </div>
    </section>
  );
}

function TargetCard({ subject, forecastPct }: { subject: SubjectId; forecastPct: number | null }) {
  const { data, d, updateStan, today } = useStore();
  const opts = TARGET_OPTIONS[subject] ?? [30, 50, 70, 90];
  const target = data.stan.targets?.[subject];
  const topics = targetTopics(subject, target);
  const pending = topics?.filter((t) => topicLevel(d.active.results, subject, t, d.mastery[subject][t]?.value ?? null, today) !== 'opanowany') ?? [];
  return (
    <section className="card stack-2" aria-label="Cel">
      <div className="row-between">
        <h2>Cel</h2>
        {target != null && forecastPct != null ? (
          <span className={`tnum ${forecastPct >= target ? 'ok-text' : ''}`} style={{ fontWeight: 650 }}>
            prognoza {forecastPct}% / cel {target}%
          </span>
        ) : null}
      </div>
      <TargetSlider label="Cel w procentach" marks={opts} value={target} onChange={(v) => updateStan((st) => ({ ...st, targets: { ...(st.targets ?? {}), [subject]: v } }))} />
      {topics ? (
        <>
          <p className="small muted">
            Do tego celu wystarczą działy: {topics.map((t) => shortTopic(t)).join(', ')}. Plan skupia się na nich, reszta pojawia się rzadziej.
          </p>
          {pending.length ? (
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {pending.slice(0, 6).map((t) =>
                generatorsFor(subject, t).length ? (
                  <button key={t} type="button" className="btn btn-secondary btn-sm" onClick={() => go({ name: 'cwiczenie', subject, topic: t })}>
                    Ćwicz: {shortTopic(t)}
                  </button>
                ) : null,
              )}
            </div>
          ) : (
            <p className="small ok-text">Wszystkie działy do celu są opanowane.</p>
          )}
        </>
      ) : target != null ? (
        <p className="small muted">Plan obejmuje wszystkie działy.</p>
      ) : (
        <p className="small muted">Wybierz cel, żeby plan skupił się na działach, które go dają (dla matematyki według planu matemaks).</p>
      )}
    </section>
  );
}

/** Gdzie tracisz punkty i czas (ostatnie 60 dni wybranego przedmiotu). */
function LossesSection({ subject }: { subject: SubjectId }) {
  const { d, today } = useStore();
  const l = useMemo(() => topicLosses(d.active.results, subject, today, (id) => d.tasks.get(id)?.minutes ?? null), [d.active.results, d.tasks, subject, today]);
  const lost = byLostPoints(l);
  const slow = bySlowness(l);
  const top = lost[0]?.lost ?? 1;
  const mm = (sec: number) => `${Math.max(1, Math.round(sec / 60))} min`;
  const math = subject === 'mat-p' || subject === 'mat-r';
  return (
    <details className="card pg-sec">
      <summary>
        <span>Gdzie tracisz punkty i czas</span>
        <span className="muted small">60 dni</span>
      </summary>
      {!lost.length && !slow.length ? (
        <p className="muted small">Za mało wyników, żeby to policzyć. Rozwiąż kilka zadań z tego przedmiotu.</p>
      ) : (
        <div className="stack" style={{ paddingTop: 8 }}>
          {lost.length ? (
            <div className="stack-2">
              <h3 style={{ margin: 0 }}>Najwięcej utraconych punktów</h3>
              {lost.map((x) => (
                <div key={x.topic} className="loss-row">
                  <span className="grow">
                    <span className="row-between small">
                      <b>{shortTopic(x.topic)}</b>
                      <span className="tnum muted">
                        −{String(x.lost).replace('.', ',')} pkt z {Math.round(x.max)} · {x.n} zad.
                      </span>
                    </span>
                    <span className="lk2-bar" aria-hidden="true">
                      <i style={{ width: `${Math.round((x.lost / top) * 100)}%`, background: 'var(--zle)' }} />
                    </span>
                  </span>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => go(math ? { name: 'cwiczenie', subject: subject as 'mat-p' | 'mat-r', topic: x.topic, goal: true } : { name: 'zadania', subject, topic: x.topic })}>
                    Ćwicz
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          {slow.length ? (
            <div className="stack-2">
              <h3 style={{ margin: 0 }}>Za długo w porównaniu z planem</h3>
              <ul className="small" style={{ margin: 0, paddingLeft: '1.25rem' }}>
                {slow.map((x) => (
                  <li key={x.topic}>
                    <b>{shortTopic(x.topic)}</b>: średnio {mm(x.avgSec)} na zadanie, plan zakłada ok. {mm(x.expSec)}.
                  </li>
                ))}
              </ul>
              <p className="small muted" style={{ margin: 0 }}>Na maturze czas się kumuluje. Ćwicz te tematy z włączonym stoperem.</p>
            </div>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>Czas na zadania mieści się w tempie, które zakłada plan.</p>
          )}
        </div>
      )}
    </details>
  );
}
