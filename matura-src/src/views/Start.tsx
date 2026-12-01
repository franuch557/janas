import { useMemo, useState } from 'react';
import { Illustration, timeOfDay } from '../ui/Illustration';
import { DEFAULT_LOOK } from '../model';
import { SUBJECTS, type PlanItem } from '../model';
import { useStore } from '../store/AppStore';
import { addDays, diffDays, weekStart } from '../logic/dates';
import { fmtWeekdayLong } from './startParts';
import { dni, zadan } from '../logic/format';
import { Banner, Empty } from '../ui/common';
import { AddSheet, flowFor, openItem, PlanCard, SwapSheet } from './planParts';
import { WeeklyCard } from './Weekly';
import { ExamsCard, ForecastCard, QuickModes, WeekCard } from './startParts';
import { ReviewCard } from './Review';
import { NewMilestoneCard } from './milestonesParts';

export function SyncBanner() {
  const { sync, retrySync, storageFull, cloud } = useStore();
  if (storageFull) {
    return (
      <Banner tone="bad">
        {cloud ? 'Pamięć przeglądarki jest pełna. Wyniki zapisują się tylko w chmurze.' : 'Pamięć przeglądarki jest pełna. Nowe wyniki mogą nie zostać zapisane na tym urządzeniu.'}
      </Banner>
    );
  }
  if (sync.state === 'lokalnie' && sync.message) return <Banner tone="warn" icon="chmuraBlad">{sync.message}</Banner>;
  if (sync.state !== 'blad' && sync.state !== 'offline') return null;
  return (
    <Banner tone={sync.state === 'blad' ? 'bad' : 'warn'} icon="chmuraBlad" action={{ label: 'Spróbuj ponownie', run: retrySync }}>
      {sync.message ?? 'Nie udało się zapisać na serwerze. Wyniki są na tym urządzeniu.'}
    </Banner>
  );
}

export function PacksBanner() {
  const { d, retryPacks } = useStore();
  if (!d.packsError) return null;
  return (
    <Banner tone="bad" action={{ label: 'Spróbuj ponownie', run: retryPacks }}>
      Nie udało się wczytać zadań z arkuszy CKE.
    </Banner>
  );
}

/** Siatka całego okresu nauki (do przeniesienia na ekran Postęp). */
export function Tape() {
  const { d, data, today } = useStore();
  const enabled = SUBJECTS.filter((s) => data.stan.enabled[s.id]);
  const last = enabled.map((s) => s.examDate).sort().slice(-1)[0] ?? today;
  const first = [data.stan.startedAt, ...d.days].sort()[0] ?? today;
  const from = weekStart(first < today ? first : today);
  const weeks = useMemo(() => {
    const out: string[][] = [];
    for (let w = from; w <= last; w = addDays(w, 7)) out.push(Array.from({ length: 7 }, (_, i) => addDays(w, i)));
    return out;
  }, [from, last]);
  const examOn = new Map(enabled.map((s) => [s.examDate, s]));
  const [info, setInfo] = useState(false);
  const firstExam = enabled.map((s) => s.examDate).filter((x) => x >= today).sort()[0];
  const studied = [...d.days].filter((x) => x <= today).length;
  const text = `Uczysz się ${dni(d.streak)} z rzędu, razem ${dni(studied)} z nauką.${firstExam ? ` Do pierwszego egzaminu ${dni(diffDays(firstExam, today))}.` : ''}`;
  return (
    <div className="stack-2">
      <button type="button" className="tape-btn" onClick={() => setInfo((x) => !x)} aria-expanded={info} aria-label={text}>
        <span className="tape-grid" style={{ ['--weeks' as string]: weeks.length }} aria-hidden="true">
          {weeks.flatMap((w) =>
            w.map((day) => {
              const ex = examOn.get(day);
              const on = d.days.has(day);
              return (
                <span
                  key={day}
                  className={`tc${on ? ' on' : ''}${day === today ? ' today' : ''}${day === today && on ? ' fill' : ''}${ex ? ' exam' : ''}${day > last ? ' after' : ''}`}
                  style={ex ? { ['--sc' as string]: `var(--s-${ex.id})` } : undefined}
                />
              );
            }),
          )}
        </span>
      </button>
      {info ? <span className="tape-label">{text}</span> : null}
    </div>
  );
}

export function StartView() {
  const { d, data, today, setFlow } = useStore();
  const look = data.stan.look ?? DEFAULT_LOOK;
  const show = (id: string) => !look.hidden.includes(id);
  const quickTop = look.quickTop;
  const tod = timeOfDay();
  const [swap, setSwap] = useState<PlanItem | null>(null);
  const [adding, setAdding] = useState(false);
  const day = d.todayPlan;
  const items = day?.items ?? [];
  const work = items.filter((i) => i.kind !== 'korepetycje');
  const doneCount = work.filter((i) => d.doneOf(today, i)).length;
  const minutes = work.filter((i) => !d.doneOf(today, i)).reduce((a, i) => a + i.minutes, 0);
  const firstOpen = work.find((i) => !d.doneOf(today, i) && i.kind !== 'przegląd');
  const planned = new Set(items.map((i) => i.taskId).filter(Boolean));
  const extra = d.active.results.filter((r) => r.d === today && !planned.has(r.task) && !r.session);
  const skipped = d.plan.skipped.filter(() => !d.packsLoading);
  const left = work.length - doneCount;

  const start = () => {
    if (!firstOpen) return;
    setFlow(flowFor(today, items));
    openItem(firstOpen, d);
  };

  return (
    <div className="page wide start" style={{ maxWidth: 1180 }}>
      <div className="stack empty-collapse">
        <SyncBanner />
        <PacksBanner />
      </div>
      <header className="start-head">
        <div>
          <p className="start-date">
            {tod.greet}! {fmtWeekdayLong(today)}
          </p>
          <h1>
            {!work.length ? 'Na dziś wolne' : left === 0 ? 'Plan na dziś zrobiony. Dobra robota!' : `${zadan(left)} na dziś`}
            {left > 0 && minutes ? <span className="start-min tnum"> ok. {minutes} min</span> : null}
          </h1>
          {work.length && left > 0 && doneCount > 0 ? <p className="small start-cheer">Już {doneCount} z {work.length} za Tobą. Jeszcze trochę.</p> : null}
          {!work.length ? <p className="small start-cheer">Odpocznij albo zrób coś krótkiego z „Mam chwilę”.</p> : null}
        </div>
        <Illustration kind={!work.length ? 'wolne' : left === 0 ? 'gotowe' : tod.ill} size={84} />
      </header>
      {quickTop ? <QuickModes /> : null}
      <div className="start-grid">
        <section className="stack start-today" aria-labelledby="kolejka">
          <div className="row-between">
            <h2 id="kolejka">Kolejka na dziś</h2>
            {firstOpen ? (
              <button type="button" className="btn btn-primary" onClick={start}>
                {doneCount ? 'Ucz się dalej' : 'Zacznij naukę'}
              </button>
            ) : work.length ? (
              <span className="tnum" style={{ color: 'var(--seria-tekst)', fontWeight: 600 }}>
                Seria: {dni(d.streak)}
              </span>
            ) : null}
          </div>
          {day?.notes.map((n) => (
            <Banner tone="info" key={n}>
              {n}
            </Banner>
          ))}
          {skipped.map((s) => (
            <Banner tone="info" key={s}>
              {SUBJECTS.find((x) => x.id === s)!.name}: brak zadań, plan go pomija.
            </Banner>
          ))}
          {d.packsLoading && !work.length ? (
            <div className="card" aria-busy="true">
              <p className="muted">Ładowanie zadań…</p>
            </div>
          ) : work.length === 0 ? (
            <Empty text="Na dziś nie masz nic w planie." action={{ label: 'Dodaj zadanie', run: () => setAdding(true) }} />
          ) : (
            <div className="queue">
              <div className="queue-progress" role="progressbar" aria-valuemin={0} aria-valuemax={work.length} aria-valuenow={doneCount} aria-label={`Plan na dziś, ${doneCount} z ${work.length}`}>
                <i style={{ width: `${Math.round((doneCount / work.length) * 100)}%` }} />
              </div>
              {items.map((it) => (
                <PlanCard key={it.ref} date={today} item={it} onSwap={() => setSwap(it)} />
              ))}
            </div>
          )}
          {!quickTop ? <QuickModes /> : null}
          {show('kamienie') ? <NewMilestoneCard /> : null}
          {show('powtorki') ? <ReviewCard /> : null}
          <div className="row-between">
            <button type="button" className="btn btn-secondary" onClick={() => setAdding(true)}>
              Dodaj zadanie
            </button>
            {extra.length ? <span className="small muted">Poza planem: {zadan(new Set(extra.map((r) => r.task)).size)} z wynikiem.</span> : null}
          </div>
          {show('raport') ? <WeeklyCard /> : null}
        </section>
        <aside className="stack start-side" aria-label="Podsumowanie">
          {show('egzaminy') ? <ExamsCard /> : null}
          {show('tydzien') ? <WeekCard /> : null}
          {show('prognoza') ? <ForecastCard diagInPlan={items.some((i) => i.kind === 'diagnoza')} /> : null}
        </aside>
      </div>
      {swap ? <SwapSheet date={today} item={swap} onClose={() => setSwap(null)} /> : null}
      {adding ? <AddSheet date={today} onClose={() => setAdding(false)} /> : null}
    </div>
  );
}
