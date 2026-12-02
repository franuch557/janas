import { MemoryMapView, ReviewView } from './views/Review';
import { PracticeView } from './views/Practice';
import { CommuteView } from './views/Commute';
import { MistakesView, QuizView } from './views/Quiz';
import { useEffect, useRef, useState } from 'react';
import { useStore } from './store/AppStore';
import { FOCUS_ROUTES, go, useRoute, type Route } from './ui/router';
import { Icon } from './ui/icons';
import { Sheet, useNow } from './ui/common';
import { Logo } from './ui/Logo';
import { saveBlocks, savePlanDay } from './logic/planHistory';
import { SUBJECTS } from './model';
import { diffDays } from './logic/dates';
import { dni, fmtAgo } from './logic/format';
import { StartView } from './views/Start';
import { PlanView } from './views/Plan';
import { BankView } from './views/Bank';
import { TaskView } from './views/Task';
import { ExamsView, ExamView } from './views/Exams';
import { DiagnosisView } from './views/Diagnosis';
import { EssayView } from './views/Essay';
import { ProgressView } from './views/Progress';
import { SettingsView } from './views/Settings';
import { Onboarding } from './views/Onboarding';
import { useReminder } from './views/reminder';
import { FlashcardsView } from './views/Flashcards';
import { QuickMode } from './views/QuickMode';
import { BookView, BooksView, OralQuestionView, OralView } from './views/Books';
import { OralExam } from './views/OralExam';
import { NotesView } from './views/Notes';
import { MotifsView } from './views/Motifs';
import { QuickPlan } from './views/QuickPlan';
import { FormulaPractice } from './views/FormulaPractice';
import { EnOralView } from './views/EnOral';
import { setNewLook, useNewLook } from './views/nowy/look';
import { NowyShell, NowyView, useScreenSubject } from './views/nowy/Nowy';
import { TheoryView } from './views/Theory';

const TITLES: Record<string, string> = { plan: 'Plan', zadania: 'Zadania', arkusze: 'Arkusze', postep: 'Postęp', ustawienia: 'Ustawienia', notatki: 'Moje notatki', motywy: 'Motywy', fiszki: 'Fiszki', lektury: 'Lektury', lektura: 'Lektury', ustny: 'Ustny polski', 'ustny-pytanie': 'Ustny polski', 'mapa-pamieci': 'Mapa pamięci', teoria: 'Teoria' };

const NAV = [
  { name: 'start', label: 'Start', icon: 'start' },
  { name: 'plan', label: 'Plan', icon: 'plan' },
  { name: 'zadania', label: 'Zadania', icon: 'zadania' },
  { name: 'arkusze', label: 'Arkusze', icon: 'arkusze' },
  { name: 'fiszki', label: 'Fiszki', icon: 'fiszki' },
  { name: 'lektury', label: 'Lektury', icon: 'lektury' },
  { name: 'postep', label: 'Postęp', icon: 'postep' },
] as const;

/** Na telefonie 5 zakładek + „Więcej”. */
const PHONE_NAV = NAV.filter((n) => ['start', 'plan', 'zadania', 'fiszki', 'postep'].includes(n.name));
const MORE_NAV = [
  { name: 'arkusze', label: 'Arkusze', icon: 'arkusze' },
  { name: 'lektury', label: 'Lektury', icon: 'lektury' },
  { name: 'notatki', label: 'Moje notatki', icon: 'notatka' },
  { name: 'ustawienia', label: 'Ustawienia', icon: 'ustawienia' },
  { name: 'nowy', label: 'Nowy wygląd (test)', icon: 'graj' },
] as const;

export function useSyncInfo() {
  const { sync } = useStore();
  const now = useNow(30_000);
  const text =
    sync.state === 'lokalnie'
      ? 'Zapis na tym urządzeniu'
      : sync.state === 'laczenie'
        ? 'Łączenie z zapisem w chmurze'
        : sync.state === 'zapisywanie'
          ? 'Zapisywanie…'
          : sync.state === 'blad'
            ? 'Błąd zapisu w chmurze'
            : sync.state === 'offline'
              ? 'Brak połączenia z chmurą'
              : sync.lastSavedAt
                ? `Zapisano ${fmtAgo(sync.lastSavedAt, now)}`
                : 'Zapisano';
  const icon = sync.state === 'lokalnie' ? 'urzadzenie' : sync.state === 'blad' || sync.state === 'offline' ? 'chmuraBlad' : 'chmura';
  const color = sync.state === 'blad' ? 'var(--zle)' : sync.state === 'offline' ? 'var(--seria)' : undefined;
  return { text, icon, color };
}

export function SyncButton() {
  const { text, icon, color } = useSyncInfo();
  return (
    <button type="button" className="btn btn-icon" aria-label={text} title={text} style={{ color }} onClick={() => go('#ustawienia')}>
      <Icon name={icon} />
    </button>
  );
}

function Shell({ route, children }: { route: Route; children: React.ReactNode }) {
  const { d, data, today, toasts, dismissToast } = useStore();
  const sync = useSyncInfo();
  const [more, setMore] = useState(false);
  const newLook = useNewLook();
  const work = (d.todayPlan?.items ?? []).filter((i) => i.kind !== 'korepetycje');
  const leftToday = work.filter((i) => !d.doneOf(today, i)).length;
  const cards = data.cards.filter((c) => !c.deleted && c.due <= today && c.reviewedOn !== today).length;
  const counts: Record<string, number> = { start: leftToday, fiszki: cards };
  const nextExam = SUBJECTS.filter((s) => data.stan.enabled[s.id] && s.examDate >= today).sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
  const daysLeft = nextExam ? diffDays(nextExam.examDate, today) : null;
  const syncBad = sync.color != null;
  const active = route.name === 'zadanie' || route.name === 'teoria' ? 'zadania' : ['lektura', 'ustny', 'ustny-pytanie', 'motywy'].includes(route.name) ? 'lektury' : route.name === 'mapa-pamieci' ? 'postep' : route.name;
  const focus = FOCUS_ROUTES.has(route.name);
  const toastsEl = (
    <div className={`toasts${focus ? ' focus-mode' : ''}`} aria-live="polite">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <span className="t">{t.text}</span>
          {t.action ? (
            <button
              type="button"
              onClick={() => {
                t.action!.run();
                dismissToast(t.id);
              }}
            >
              {t.action.label}
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
  if (focus) {
    return (
      <>
        {children}
        {toastsEl}
      </>
    );
  }
  if (newLook) {
    return (
      <NowyShell route={route} toasts={toastsEl}>
        {children}
      </NowyShell>
    );
  }
  return (
    <div className="app with-nav">
      <a href="#tresc" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('tresc')?.focus(); }}>
        Przejdź do treści
      </a>
      <nav className="sidebar" aria-label="Nawigacja główna">
        <div className="brand">
          <Logo size={34} />
          Matura 2027
        </div>
        {NAV.map((n) => (
          <a key={n.name} href={`#${n.name}`} className="navitem" aria-current={active === n.name ? 'page' : undefined}>
            <span className="pill">
              <Icon name={n.icon} />
            </span>
            {n.label}
            {counts[n.name] ? (
              <span className="nav-n tnum" aria-label={n.name === 'start' ? `${counts[n.name]} na dziś` : `${counts[n.name]} do powtórki`}>
                {counts[n.name]}
              </span>
            ) : null}
          </a>
        ))}
        <div className="spacer" />
        <div className="side-extra">
          <span style={{ color: 'var(--seria)', fontWeight: 650 }}>Seria: {dni(d.streak)}</span>
          <span className="row" style={{ color: sync.color ?? 'var(--tekst-2)' }} title={sync.text}>
            <Icon name={sync.icon} size={18} /> {sync.text}
          </span>
        </div>
        <a href="#nowy" className="navitem">
          <span className="pill">
            <Icon name="graj" />
          </span>
          Nowy wygląd (test)
        </a>
        <a href="#notatki" className="navitem" aria-current={active === 'notatki' ? 'page' : undefined}>
          <span className="pill">
            <Icon name="notatka" />
          </span>
          Moje notatki
        </a>
        <a href="#ustawienia" className="navitem" aria-current={active === 'ustawienia' ? 'page' : undefined}>
          <span className="pill">
            <Icon name="ustawienia" />
          </span>
          Ustawienia
        </a>
      </nav>
      <div>
        <header className="topbar">
          <Logo size={30} />
          <span className="title" aria-hidden={route.name !== 'start' ? true : undefined}>
            {TITLES[route.name] ?? 'Matura 2027'}
          </span>
          {syncBad ? <SyncButton /> : null}
          {daysLeft != null ? (
            <a href="#start" className="top-count tnum" aria-label={`${dni(daysLeft)} do egzaminu: ${nextExam!.name.toLowerCase()}`}>
              <b>{dni(daysLeft)}</b> do matury
            </a>
          ) : null}
        </header>
        <main className="main" id="tresc" tabIndex={-1}>
          {children}
        </main>
      </div>
      <nav className="bottomnav" aria-label="Nawigacja główna">
        {PHONE_NAV.map((n) => (
          <a key={n.name} href={`#${n.name}`} className="navitem" aria-current={active === n.name ? 'page' : undefined}>
            <span className="pill">
              <Icon name={n.icon} />
              {counts[n.name] ? <span className="nav-dot" aria-hidden="true" /> : null}
            </span>
            {n.label}
          </a>
        ))}
        <button type="button" className="navitem" aria-haspopup="dialog" aria-current={MORE_NAV.some((n) => n.name === active) ? 'page' : undefined} onClick={() => setMore(true)}>
          <span className="pill">
            <Icon name="wiecej" />
          </span>
          Więcej
        </button>
      </nav>
      {more ? (
        <Sheet title="Więcej" onClose={() => setMore(false)}>
          <div className="more-list">
            {MORE_NAV.map((n) => (
              <a key={n.name} href={`#${n.name}`} className="more-item" aria-current={active === n.name ? 'page' : undefined} onClick={() => setMore(false)}>
                <Icon name={n.icon} />
                {n.label}
              </a>
            ))}
          </div>
          <p className="small muted row" style={{ color: sync.color ?? undefined }}>
            <Icon name={sync.icon} size={18} /> {sync.text}
          </p>
        </Sheet>
      ) : null}
      {toastsEl}
    </div>
  );
}

function useTheme(newLook: boolean) {
  const { data } = useStore();
  const { theme, textSize, look } = data.stan;
  useEffect(() => {
    const el = document.documentElement;
    el.setAttribute('data-accent', look?.accent ?? 'kobalt');
    el.setAttribute('data-palette', look?.palette ?? 'standard');
    el.setAttribute('data-density', look?.density ?? 'normalna');
    el.setAttribute('data-font', look?.font ?? 'czytelna');
    try {
      localStorage.setItem('matura2027-wyglad', JSON.stringify({ a: look?.accent, p: look?.palette }));
    } catch {
      /* bez zapamiętania przed startem */
    }
  }, [look]);
  useEffect(() => {
    const el = document.documentElement;
    el.lang = 'pl';
    el.setAttribute('data-size', textSize);
    // Motyw „systemowy” śledzi ustawienie telefonu/komputera na bieżąco.
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = !newLook && (theme === 'ciemny' || (theme === 'system' && mq.matches));
      el.setAttribute('data-theme', dark ? 'dark' : 'light');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme, textSize, newLook]);
}

/** Skróty klawiszowe: g s, g p, g z, g a, g o. */
function useShortcuts(enabled: boolean) {
  const last = useRef<{ key: string; t: number } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
      const prev = last.current;
      if (prev && prev.key === 'g' && Date.now() - prev.t < 1200) {
        const map: Record<string, string> = { s: '#start', p: '#plan', z: '#zadania', a: '#arkusze', o: '#postep' };
        if (map[e.key]) go(map[e.key]);
        last.current = null;
        return;
      }
      last.current = { key: e.key, t: Date.now() };
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [enabled]);
}

export default function App() {
  const route = useRoute();
  const { data, ready, d, today } = useStore();
  const newLook = useNewLook();
  const screenSubject = useScreenSubject(route);
  useTheme(newLook);
  useEffect(() => {
    if (route.name === 'nowy') setNewLook(true);
  }, [route.name]);
  useEffect(() => {
    const el = document.documentElement;
    if (newLook) el.setAttribute('data-nowy', screenSubject);
    else el.removeAttribute('data-nowy');
  }, [newLook, screenSubject]);
  // historia planu: zaległe zadania wracają w kolejnych dniach
  const todayTasks = (d.todayPlan?.items ?? []).map((i) => i.taskId).filter((x): x is string => !!x).join(',');
  useEffect(() => {
    if (ready && data.stan.onboarded && !d.packsLoading) savePlanDay(today, todayTasks ? todayTasks.split(',') : []);
  }, [ready, data.stan.onboarded, d.packsLoading, today, todayTasks]);
  // dział tygodnia: zapamiętany, żeby plan nie zmieniał go przy każdym przeliczeniu
  const blocksKey = JSON.stringify(d.plan.todayBlocks ?? {});
  useEffect(() => {
    if (ready && data.stan.onboarded && !d.packsLoading) saveBlocks(d.plan.todayBlocks);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, data.stan.onboarded, d.packsLoading, blocksKey]);
  useReminder();
  const focus = FOCUS_ROUTES.has(route.name);
  useShortcuts(!focus);

  // Decyzja o powitaniu dopiero po pierwszej odpowiedzi zapisu w chmurze: drugie
  // urządzenie dostaje wtedy stan z pierwszego i nie zaczyna od nowa.
  useEffect(() => {
    if (!ready) return;
    if (!data.stan.onboarded && route.name !== 'powitanie' && route.name !== 'diagnoza') go('#powitanie', true);
    if (data.stan.onboarded && route.name === 'powitanie') go('#start', true);
  }, [ready, data.stan.onboarded, route.name]);

  let view: React.ReactNode;
  switch (route.name) {
    case 'powitanie':
      view = <Onboarding />;
      break;
    case 'plan':
      view = <PlanView />;
      break;
    case 'zadania':
      view = <BankView subject={route.subject} topic={route.topic} />;
      break;
    case 'zadanie':
      view = <TaskView key={route.id} id={route.id} />;
      break;
    case 'arkusze':
      view = <ExamsView />;
      break;
    case 'arkusz':
      view = <ExamView key={`${route.examId}-${route.partId}`} examId={route.examId} partId={route.partId} />;
      break;
    case 'diagnoza':
      view = <DiagnosisView key={route.subject} subject={route.subject} />;
      break;
    case 'wypracowanie':
      view = <EssayView key={route.id} id={route.id} />;
      break;
    case 'postep':
      view = <ProgressView subject={route.subject} />;
      break;
    case 'ustawienia':
      view = <SettingsView />;
      break;
    case 'notatki':
      view = <NotesView />;
      break;
    case 'motywy':
      view = <MotifsView />;
      break;
    case 'plan-wypracowania':
      view = <QuickPlan />;
      break;
    case 'wzory':
      view = <FormulaPractice />;
      break;
    case 'ustny-angielski':
      view = <EnOralView />;
      break;
    case 'fiszki':
      view = <FlashcardsView />;
      break;
    case 'piec-minut':
      view = <QuickMode key="5" minutes={5} />;
      break;
    case 'dziesiec-minut':
      view = <QuickMode key="10" minutes={10} />;
      break;
    case 'cwiczenie':
      view = <PracticeView key={`${route.subject}-${route.topic}-${route.goal ? 'g' : ''}`} subject={route.subject} topic={route.topic} goal={route.goal ? 2 : undefined} />;
      break;
    case 'sprawdzian':
      view = <QuizView />;
      break;
    case 'tramwaj':
      view = <CommuteView />;
      break;
    case 'bledy':
      view = <MistakesView />;
      break;
    case 'powtorki':
      view = <ReviewView key={`${route.subject}-${route.topic}`} subject={route.subject} topic={route.topic} />;
      break;
    case 'mapa-pamieci':
      view = <MemoryMapView />;
      break;
    case 'teoria':
      view = <TheoryView key={route.topic ?? ''} topic={route.topic} skill={route.skill} />;
      break;
    case 'lektury':
      view = <BooksView />;
      break;
    case 'lektura':
      view = <BookView key={route.id} id={route.id} />;
      break;
    case 'ustny':
      view = <OralView />;
      break;
    case 'ustny-egzamin':
      view = <OralExam />;
      break;
    case 'ustny-pytanie':
      view = <OralQuestionView key={route.nr} nr={route.nr} />;
      break;
    case 'nowy':
      view = <NowyView tab={route.tab} subject={route.subject} />;
      break;
    default:
      view = newLook ? <NowyView tab="dzis" subject={null} /> : <StartView />;
  }
  return <Shell route={route}>{view}</Shell>;
}
