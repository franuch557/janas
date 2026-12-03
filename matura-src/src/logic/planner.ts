// Planer: plan dzienny od dziś do ostatniego egzaminu.
//
// Zasady (z audytu wersji 2):
// - planuje tylko to, co da się zrobić w aplikacji: zadania z obrazem,
//   pełne arkusze z pakietem obrazów, diagnozę z wystarczającej liczby zadań;
// - każdy włączony przedmiot z zadaniami dostaje czas; przedmiot bez zadań
//   jest zwracany w `skipped`, żeby widok mógł to powiedzieć wprost;
// - to samo zadanie najwyżej raz na MIN_GAP dni; po nieudanej powtórce
//   bierze inne zadanie z tego samego tematu;
// - arkusz próbny nie powtarza się, dopóki są nierozwiązane;
// - fazy liczone od daty egzaminu każdego przedmiotu; dzień przed egzaminem
//   blokuje tylko ten przedmiot; arkusz za długi na jeden dzień jest dzielony
//   na części (polski: arkusz 1 i arkusz 2);
// - ręczne zmiany (nadpisania dnia) są stosowane przy każdym przeliczeniu.
//
// Wersja 6 (na podstawie badań nad uczeniem się):
// - wspólne fazy dla wszystkich przedmiotów: do 1 marca nowe działy, od 1 marca
//   arkusze i zadania mieszane (interleaving), ostatnie 2 tygodnie przed pierwszym
//   egzaminem powtórki i arkusze na czas (Rohrer i Taylor 2007, Dunlosky i in. 2013);
// - arkusz próbny raz w tygodniu, w ostatnich tygodniach co 3–4 dni;
// - jeden lżejszy dzień w tygodniu: połowa czasu, tylko powtórki i fiszki
//   (odpoczynek i zapas chronią przed wypaleniem);
// - zadania zaplanowane w ostatnich dniach i niezrobione wracają najpierw;
// - odstępy powtórek 1, 3, 7, 14, 30 dni (Cepeda i in. 2008: dłuższe odstępy
//   przy odległym egzaminie), a w ostatnich 2 tygodniach wraca każde zadanie,
//   które kiedyś poszło słabo (przegląd błędów).
//
// Wersja 8 (umiejętności z matematyki, src/logic/skillRating.ts):
// - w dziale tygodnia najpierw zadania ze słabych umiejętności (wciąż od łatwiejszych),
// - przeplatanie (30%) wybiera zadania z najsłabszych i zapominanych umiejętności,
// - co PROBE_EVERY dni jedno zadanie sprawdza umiejętność bez danych z działu,
//   który uczeń już zaczął (żeby poznać jej poziom, zanim przyjdzie powtórka).

import { SUBJECTS, type DayOverride, type DayPlan, type Lesson, type PlanItem, type SubjectDef, type SubjectId } from '../model';
import { addDays, dateRange, diffDays, weekStart, weekday } from './dates';
import { isDue, nextSrs, NEW_SRS, type SrsState } from './srs';
import { cardsMinutes } from './flashcards';
import { SKILL_BY_ID } from '../data/skills';

/** Waga przedmiotu w dniu jego korepetycji (zajęcia są już nauką tego przedmiotu). */
const LESSON_WEIGHT = 0.6;

export const MIN_GAP = 3;
export const MAX_SUBJECTS_PER_DAY = 2;
export const MAX_TASKS_PER_DAY = 6;
const SIM_PCT = 75;
/**
 * Wypracowanie co tyle dni: polski (wypracowanie to ponad połowa punktów arkusza) raz w tygodniu,
 * od fazy powtórki co 4 dni; angielski co 10, potem co 7 dni. Pisania uczy tylko pisanie z oceną.
 */
export const ESSAY_EVERY: Record<'polski' | 'angielski', [number, number]> = { polski: [7, 4], angielski: [10, 7] };
/** Między wypracowaniami z polskiego: plan wypracowania na czas (15 min), najwyżej co 3 dni. */
export const ESSAY_PLAN_EVERY = 3;
export const ESSAY_PLAN_MINUTES = 15;
export function essayPlanRef(date: string): string {
  return `pw:${date}`;
}

export type Phase = 'nowe tematy' | 'powtórka' | 'arkusze' | 'przegląd' | 'po egzaminie';

/** Granice faz liczone od pierwszego egzaminu: 1 marca i 14 dni przed egzaminem. */
export function phaseSplit(firstExam: string): { mixed: string; final: string } {
  const final = addDays(firstExam, -14);
  const march = `${firstExam.slice(0, 4)}-03-01`;
  return { mixed: march < final ? march : final, final };
}

export function phaseFor(examDate: string, date: string, firstExam: string = examDate): Phase {
  if (date >= examDate) return 'po egzaminie';
  const left = diffDays(examDate, date);
  if (left === 1) return 'przegląd';
  const { mixed, final } = phaseSplit(firstExam);
  if (date >= final) return 'arkusze';
  if (date >= mixed) return 'powtórka';
  return 'nowe tematy';
}

/** Lżejszy dzień tygodnia: niedziela, a gdy w niedzielę nie ma nauki, sobota. */
export function lightWeekday(dayMinutes: number[]): number | null {
  if ((dayMinutes[0] ?? 0) > 0) return 0;
  if ((dayMinutes[6] ?? 0) > 0) return 6;
  return null;
}

export interface PlanTask {
  id: string;
  subjectId: SubjectId;
  topics: string[];
  minutes: number;
  essay: boolean;
  /** Ma obraz treści (CKE z pakietem albo zrzut ekranu). */
  image: boolean;
}

export interface PlanExam {
  id: string;
  subjectId: SubjectId;
  year: number;
  /** Części do zaplanowania; [null] = cały arkusz naraz. */
  parts: { id: string | null; minutes: number }[];
}

export interface PlannerInput {
  today: string;
  until?: string;
  enabled: Record<SubjectId, boolean>;
  dayMinutes: number[];
  /** Stałe zajęcia z przedmiotów (korepetycje), poza czasem nauki. */
  lessons: Lesson[];
  /** Tematy z wariantami zadań (generatory): gdy zadań CKE z tematu brak, plan daje ćwiczenie. */
  practice?: Partial<Record<SubjectId, string[]>>;
  overrides: Record<string, DayOverride>;
  tasks: PlanTask[];
  exams: PlanExam[];
  /** Stan powtórek zadań z wyników sprzed dziś. */
  srs: Map<string, SrsState>;
  /** Arkusze (`examId|partId`) zakończone przed dziś. */
  mocksDone: Set<string>;
  /** Przedmioty z diagnozą zakończoną przed dziś. */
  diagnosed: Set<SubjectId>;
  /** Przedmioty, dla których da się złożyć diagnozę, i jej czas. */
  diagnosisMinutes: Partial<Record<SubjectId, number>>;
  /** Co zrobiono dziś (wpływa na kolejne dni, nie zmienia dzisiejszej listy). */
  doneToday?: { tasks: string[]; mocks: string[]; diagnosed: SubjectId[] };
  /** Priorytety tematów: przedmiot → temat → priorytet. */
  priorities: Partial<Record<SubjectId, Record<string, number>>>;
  /** Ostatni dzień nauki przedmiotu przed dziś. */
  lastStudied?: Partial<Record<SubjectId, string>>;
  /** Liczba fiszek do powtórki danego dnia (pozycja „Fiszki”, 5–10 min). */
  cardsDue?: (date: string) => number;
  /** Zadania zaplanowane w ostatnich dniach i niezrobione (wracają najpierw). */
  missed?: { id: string; date: string }[];
  /** Zadania, które kiedyś poszły słabo (poniżej 70%): przegląd błędów w ostatnich 2 tygodniach. */
  everWrong?: Set<string>;
  /** Wyłącza lżejszy dzień (testy starszych zasad). */
  noLightDay?: boolean;
  /** Tematy z lekcją teorii (pozycja „Teoria” na start działu tygodnia). */
  theory?: Partial<Record<SubjectId, string[]>>;
  /** Tematy już ćwiczone albo opanowane (nie zostają działem tygodnia). */
  practiced?: Partial<Record<SubjectId, string[]>>;
  /** Bieżący dział tygodnia z poprzednich dni (żeby plan nie zmieniał go co dzień). */
  blocks?: Partial<Record<SubjectId, { topic: string; start: string }>>;
  /** Dzień ostatniego sprawdzianu mieszanego (test kontrolny co 2 tygodnie). */
  lastQuiz?: string | null;
  /** Dzień ostatniego planu wypracowania na czas (polski). */
  lastEssayPlan?: string | null;
  /** Umiejętności zadania (matematyka). */
  skillOf?: (taskId: string) => string[];
  /** Potrzeba ćwiczenia sprawdzonych umiejętności (0..1); brak wpisu = umiejętność niesprawdzona. */
  skillNeed?: Partial<Record<SubjectId, Record<string, number>>>;
}

/** Co ile dni (na przedmiot) planer sprawdza jedną niesprawdzoną umiejętność. */
export const PROBE_EVERY = 3;
const UNTESTED = 0.6;
const WEAK = 0.5;

/** Dział tygodnia: do 7 dni albo 16 zadań, ok. 70% czasu przedmiotu; reszta to powtórki innych działów. */
export const BLOCK_DAYS = 7;
export const BLOCK_TASKS = 16;
export const BLOCK_SHARE = 0.7;
/**
 * Po tylu zadaniach w dziale tygodnia przeplatanie rośnie do połowy czasu (do 3 działów naraz):
 * najpierw trzeba poznać dział, potem zadania mieszane uczą wybierać metodę (Rohrer i in. 2020).
 */
export const BLOCK_INTRO_TASKS = 6;
export const BLOCK_SHARE_LATER = 0.5;
export const QUIZ_EVERY = 14;

export interface PlanResult {
  days: DayPlan[];
  /** Włączone przedmioty bez żadnego zadania do zaplanowania. */
  skipped: SubjectId[];
  /** Działy tygodnia po zaplanowaniu (stan na koniec symulacji – do zapisu biorę stan z dziś). */
  blocks?: Partial<Record<SubjectId, { topic: string; start: string }>>;
  /** Działy tygodnia na dziś. */
  todayBlocks?: Partial<Record<SubjectId, { topic: string; start: string }>>;
}

interface SimTask {
  task: PlanTask;
  srs: SrsState;
  lastTouched: string | null;
}

export function taskRef(id: string): string {
  return `t:${id}`;
}
export function mockRef(examId: string, partId: string | null): string {
  return partId ? `a:${examId}:${partId}` : `a:${examId}`;
}
export function mockKey(examId: string, partId: string | null): string {
  return `${examId}|${partId ?? ''}`;
}

export function buildPlan(input: PlannerInput): PlanResult {
  const subjects = SUBJECTS.filter((s) => input.enabled[s.id]);
  const lastExam = subjects.map((s) => s.examDate).sort().slice(-1)[0];
  if (!subjects.length) return { days: [], skipped: [] };
  const until = input.until ?? lastExam;
  const firstExam = subjects.map((s) => s.examDate).sort()[0];
  const lightWd = input.noLightDay ? null : lightWeekday(input.dayMinutes);
  const missedLeft = new Map((input.missed ?? []).map((m) => [m.id, m.date]));
  const finalReviewed = new Set<string>();

  const sim = new Map<string, SimTask>();
  for (const t of input.tasks) {
    if (!t.image || !input.enabled[t.subjectId]) continue;
    const srs = input.srs.get(t.id) ?? NEW_SRS;
    sim.set(t.id, { task: t, srs, lastTouched: srs.lastDate });
  }
  const bySubject = new Map<SubjectId, SimTask[]>();
  for (const st of sim.values()) {
    const list = bySubject.get(st.task.subjectId) ?? [];
    list.push(st);
    bySubject.set(st.task.subjectId, list);
  }
  const skipped = subjects.filter((s) => !(bySubject.get(s.id) ?? []).length).map((s) => s.id);

  const mocksUsed = new Set(input.mocksDone);
  const diagnosed = new Set(input.diagnosed);
  const lastStudied: Partial<Record<SubjectId, string>> = { ...(input.lastStudied ?? {}) };
  const lastMockOf: Partial<Record<SubjectId, string>> = {};
  const lastMockOfExam = new Map<string, string>();
  let lastMockDate: string | null = null;
  let pendingPart: { examId: string; subjectId: SubjectId; partId: string | null; minutes: number } | null = null;
  const lastEssay: Partial<Record<SubjectId, string>> = {};
  for (const st of sim.values()) {
    if (st.task.essay && st.lastTouched) {
      const s = st.task.subjectId;
      if (!lastEssay[s] || lastEssay[s]! < st.lastTouched) lastEssay[s] = st.lastTouched;
    }
  }
  const mockDayOfWeek = new Map<string, string>();
  const weekTopic = new Map<string, number>();
  // dział tygodnia: przedmiot → { temat, start, zadań w bloku }
  const block: Partial<Record<SubjectId, { topic: string; start: string; tasks: number }>> = {};
  const blockedBefore = new Map<SubjectId, Set<string>>();
  for (const [sid, b] of Object.entries(input.blocks ?? {})) if (b) block[sid as SubjectId] = { topic: b.topic, start: b.start, tasks: 0 };
  let lastQuiz = input.lastQuiz ?? null;
  let lastEssayPlan = input.lastEssayPlan ?? null;
  let todayBlocks: PlanResult['todayBlocks'] = {};
  /** Wybór działu tygodnia: najwyższy priorytet spośród działów jeszcze nie ćwiczonych, z zadaniami albo wariantami. */
  const pickBlock = (sid: SubjectId, date: string, pool: SimTask[]) => {
    const cur = block[sid];
    const practiced = new Set(input.practiced?.[sid] ?? []);
    const keep = cur && diffDays(date, cur.start) < BLOCK_DAYS && cur.tasks < BLOCK_TASKS && !(date === input.today && practiced.has(cur.topic) && cur.start !== date);
    if (keep) return cur!;
    const used = blockedBefore.get(sid) ?? new Set<string>();
    if (cur) used.add(cur.topic);
    blockedBefore.set(sid, used);
    const prio = input.priorities[sid] ?? {};
    const hasWork = (t: string) => pool.some((st) => !st.task.essay && st.task.topics[0] === t && st.srs.status !== 'zrobione') || !!input.practice?.[sid]?.includes(t);
    const next = Object.keys(prio)
      .filter((t) => !used.has(t) && !practiced.has(t) && hasWork(t))
      .sort((a, b) => prio[b] - prio[a])[0] ?? Object.keys(prio).filter((t) => !used.has(t) && hasWork(t)).sort((a, b) => prio[b] - prio[a])[0];
    if (!next) return null;
    block[sid] = { topic: next, start: date, tasks: 0 };
    return block[sid]!;
  };

  const days: DayPlan[] = [];

  // stan zadań sprzed dotknięcia w bieżącym dniu (żeby usunięta ręcznie pozycja nie liczyła się jako zrobiona)
  let daySnap = new Map<SimTask, { srs: SrsState; lastTouched: string | null }>();
  const touch = (st: SimTask, date: string) => {
    if (!daySnap.has(st)) daySnap.set(st, { srs: st.srs, lastTouched: st.lastTouched });
    // symulacja zakłada poprawę: pierwsze podejście 75%, kolejne 95%,
    // więc zadanie wraca najwyżej dwa razy (po 7 i 14 dniach) i znika z planu
    st.srs = nextSrs(st.srs, st.srs.attempts === 0 ? SIM_PCT : 95, date);
    st.lastTouched = date;
    if (st.task.essay) lastEssay[st.task.subjectId] = date;
  };
  const gapOk = (st: SimTask, date: string) => !st.lastTouched || diffDays(date, st.lastTouched) >= MIN_GAP;
  // umiejętności: w symulacji zaplanowane sprawdzenie liczy się jak sprawdzona umiejętność
  const skillOf = input.skillOf ?? (() => []);
  const tested = new Map<SubjectId, Set<string>>();
  for (const s of subjects) tested.set(s.id, new Set(Object.keys(input.skillNeed?.[s.id] ?? {})));
  const need = (st: SimTask): number => {
    const ss = skillOf(st.task.id);
    if (!ss.length) return 0;
    const map = input.skillNeed?.[st.task.subjectId] ?? {};
    const t = tested.get(st.task.subjectId);
    return Math.max(...ss.map((x) => (t?.has(x) ? map[x] ?? UNTESTED : UNTESTED)));
  };
  const weakFirst = (st: SimTask) => (need(st) >= WEAK && skillOf(st.task.id).some((x) => tested.get(st.task.subjectId)?.has(x)) ? 0 : 1);
  const lastProbe: Partial<Record<SubjectId, string>> = {};

  for (const date of dateRange(input.today, until)) {
    const wd = weekday(date);
    const light = lightWd === wd;
    const fullMinutes = Math.max(0, input.dayMinutes[wd] ?? 0);
    const available = light ? Math.round(fullMinutes / 2) : fullMinutes;
    const day: DayPlan = { date, weekday: wd, available, used: 0, items: [], notes: [] };
    const ov = input.overrides[date];
    daySnap = new Map();
    const has = (ref: string) => day.items.some((i) => i.ref === ref);
    // Pozycje automatyczne liczę bez ręcznych zmian tego dnia: zamiana, usunięcie
    // albo dodanie zmienia tylko tę jedną pozycję, reszta dnia zostaje ta sama.
    const push = (item: PlanItem): boolean => {
      if (has(item.ref)) return false;
      day.items.push(item);
      if (item.kind !== 'korepetycje') day.used += item.minutes;
      if (item.subjectId) lastStudied[item.subjectId] = date;
      return true;
    };
    const finalizeDay = () => {
      const removed = new Set(ov?.remove ?? []);
      for (const it of day.items.filter((i) => removed.has(i.ref))) {
        const st = it.taskId ? sim.get(it.taskId) : undefined;
        const prev = st ? daySnap.get(st) : undefined;
        if (st && prev) {
          st.srs = prev.srs;
          st.lastTouched = prev.lastTouched;
        }
        if (it.kind === 'arkusz' && it.examId) {
          mocksUsed.delete(mockKey(it.examId, it.partId));
          if (pendingPart?.examId === it.examId) pendingPart = null;
        }
        if (it.kind === 'diagnoza' && it.subjectId && !input.diagnosed.has(it.subjectId)) diagnosed.delete(it.subjectId);
      }
      day.items = day.items.filter((i) => !removed.has(i.ref));
      for (const a of ov?.add ?? []) {
        const same = day.items.find((i) => i.ref === a.ref);
        if (same) {
          same.manual = true;
          continue;
        }
        day.items.push({ ...a, manual: true });
        const st = a.taskId ? sim.get(a.taskId) : undefined;
        if (st && st.lastTouched !== date) touch(st, date);
        if (a.kind === 'arkusz' && a.examId) mocksUsed.add(mockKey(a.examId, a.partId));
        if (a.kind === 'diagnoza' && a.subjectId) diagnosed.add(a.subjectId);
      }
      day.used = day.items.filter((i) => i.kind !== 'korepetycje').reduce((x, i) => x + i.minutes, 0);
      finish(day, ov);
    };
    const free = () => day.available - day.used;

    // Korepetycje (stałe zajęcia, poza czasem nauki): liczą się jako nauka przedmiotu,
    // więc tego dnia plan daje z niego mniej zadań.
    const lessonSubj = new Set<SubjectId>();
    for (const l of input.lessons) {
      const s = subjects.find((x) => x.id === l.subj);
      if (!s || l.weekday !== wd || date >= s.examDate) continue;
      lessonSubj.add(l.subj);
      push(item({ ref: `k:${l.id}:${date}`, kind: 'korepetycje', subjectId: l.subj, minutes: l.minutes, reason: `Korepetycje: ${s.name.toLowerCase()}, ${l.start}.` }));
    }

    // Fiszki do powtórki: krótka pozycja na początku dnia.
    const nCards = input.cardsDue?.(date) ?? 0;
    if (nCards > 0 && available > 0) push(item({ ref: `f:${date}`, kind: 'fiszki', minutes: cardsMinutes(nCards), reason: `Fiszki do powtórki: ${nCards}.` }));

    const phase = new Map<SubjectId, Phase>(subjects.map((s) => [s.id, phaseFor(s.examDate, date, firstExam)]));
    const examToday = subjects.filter((s) => s.examDate === date);
    for (const s of examToday) day.notes.push(`Egzamin: ${s.name.toLowerCase()}.`);

    // Dzień przed egzaminem: przegląd tylko tego przedmiotu.
    for (const s of subjects) {
      if (phase.get(s.id) !== 'przegląd') continue;
      push(item({ ref: `p:${s.id}:${date}`, kind: 'przegląd', subjectId: s.id, minutes: Math.min(30, Math.max(15, free())), reason: 'Dzień przed egzaminem: przegląd błędów, bez nowych zadań.' }));
    }

    if (light && available > 0 && !examToday.length) day.notes.push('Lżejszy dzień: połowa czasu, tylko powtórki, zaległe zadania i fiszki.');

    if (examToday.length) {
      finalizeDay();
      days.push(day);
      continue;
    }

    const active = subjects.filter((s) => {
      const p = phase.get(s.id)!;
      return (p === 'nowe tematy' || p === 'powtórka' || p === 'arkusze') && (bySubject.get(s.id) ?? []).length > 0;
    });
    const busy = new Set<SubjectId>(day.items.filter((i) => i.kind === 'arkusz' || i.kind === 'diagnoza').map((i) => i.subjectId!) as SubjectId[]);

    // Diagnoza: jedna dziennie, od przedmiotu o największej ważności.
    if (available > 0 && !light && !day.items.some((i) => i.kind === 'diagnoza')) {
      const pend = active
        .filter((s) => !diagnosed.has(s.id) && input.diagnosisMinutes[s.id] != null)
        .sort((a, b) => b.priority - a.priority)[0];
      if (pend) {
        const ok = push(item({ ref: `d:${pend.id}`, kind: 'diagnoza', subjectId: pend.id, minutes: input.diagnosisMinutes[pend.id]!, reason: 'Diagnoza na start: na jej podstawie plan wie, od czego zacząć.' }));
        if (ok) {
          diagnosed.add(pend.id);
          busy.add(pend.id);
        }
      }
    }

    // Arkusz próbny.
    if (available > 0 && !light && !day.items.some((i) => i.kind === 'arkusz' || i.kind === 'diagnoza')) {
      let placed: PlanItem | null = null;
      if (pendingPart && !['powtórka', 'arkusze'].includes(phase.get(pendingPart.subjectId) ?? '')) pendingPart = null;
      if (pendingPart) {
        placed = item({
          ref: mockRef(pendingPart.examId, pendingPart.partId),
          kind: 'arkusz',
          subjectId: pendingPart.subjectId,
          examId: pendingPart.examId,
          partId: pendingPart.partId,
          minutes: pendingPart.minutes,
          reason: 'Druga część arkusza próbnego.',
        });
        if (push(placed)) {
          mocksUsed.add(mockKey(pendingPart.examId, pendingPart.partId));
          busy.add(pendingPart.subjectId);
          lastMockDate = date;
          pendingPart = null;
        }
      } else {
        const ws = weekStart(date);
        if (!mockDayOfWeek.has(ws)) {
          let best = date;
          let bestMin = -1;
          for (let i = 0; i < 7; i++) {
            const d = addDays(ws, i);
            if (d < input.today) continue;
            // dzień z korepetycjami ma mniej siły na arkusz: przy remisie wygrywa inny dzień;
            // lżejszy dzień nie dostaje arkusza
            const m = weekday(d) === lightWd ? -1 : (input.dayMinutes[weekday(d)] ?? 0) - 0.5 * input.lessons.filter((l) => l.weekday === weekday(d)).length;
            if (m > bestMin) {
              best = d;
              bestMin = m;
            }
          }
          mockDayOfWeek.set(ws, best);
        }
        const cands = active
          .filter((s) => {
            const p = phase.get(s.id);
            if (p === 'arkusze') return !lastMockDate || diffDays(date, lastMockDate) >= 3;
            if (p === 'powtórka') return mockDayOfWeek.get(ws) === date;
            return false;
          })
          .map((s) => ({ s, exam: pickExam(input.exams, s.id, mocksUsed) ?? (phase.get(s.id) === 'arkusze' ? oldestExam(input.exams, s.id, lastMockOfExam) : null) }))
          .filter((x) => x.exam)
          .sort((a, b) => (lastMockOf[a.s.id] ?? '') .localeCompare(lastMockOf[b.s.id] ?? '') || b.s.priority - a.s.priority);
        const c = cands[0];
        if (c && c.exam) {
          const unused = c.exam.parts.filter((p) => !mocksUsed.has(mockKey(c.exam!.id, p.id)));
          // wszystkie arkusze rozwiązane: w ostatnich tygodniach wraca najdawniej robiony
          const parts = unused.length ? unused : c.exam.parts;
          lastMockOfExam.set(c.exam.id, date);
          const first = parts[0];
          placed = item({
            ref: mockRef(c.exam.id, first.id),
            kind: 'arkusz',
            subjectId: c.s.id,
            examId: c.exam.id,
            partId: first.id,
            minutes: first.minutes,
            reason: phase.get(c.s.id) === 'arkusze' ? 'Ostatnie tygodnie: arkusz co kilka dni.' : 'Arkusz próbny w tym tygodniu, w warunkach egzaminu.',
          });
          if (push(placed)) {
            mocksUsed.add(mockKey(c.exam.id, first.id));
            busy.add(c.s.id);
            lastMockDate = date;
            lastMockOf[c.s.id] = date;
            const next = parts[1];
            if (next) pendingPart = { examId: c.exam.id, subjectId: c.s.id, partId: next.id, minutes: next.minutes };
            if (first.minutes > available) day.notes.push(`Arkusz trwa ${first.minutes} min, dłużej niż zwykły czas nauki tego dnia.`);
          }
        }
      }
    }

    // Test kontrolny (sprawdzian mieszany) co 2 tygodnie w fazie powtórki: poziom działów nie starzeje się.
    if (!light && available >= 20 && active.some((s) => phase.get(s.id) === 'powtórka') && (!lastQuiz || diffDays(date, lastQuiz) >= QUIZ_EVERY)) {
      if (push(item({ ref: `q:${date}`, kind: 'test', minutes: 15, reason: 'Test kontrolny: zadania z różnych działów naraz, aktualizuje poziom działów.' }))) lastQuiz = date;
    }

    // Wybór przedmiotów dnia: priorytet × przerwa od ostatniej nauki.
    const slots = Math.max(0, MAX_SUBJECTS_PER_DAY - busy.size);
    const chosen = active
      .filter((s) => !busy.has(s.id))
      .map((s) => {
        const last = lastStudied[s.id];
        const gap = last ? Math.max(0, diffDays(date, last)) : 7;
        // przedmiot z korepetycjami tego dnia: mniejsza waga (zajęcia są już nauką)
        const p = lessonSubj.has(s.id) ? s.priority * LESSON_WEIGHT : s.priority;
        // zaległe zadania z przedmiotu: przedmiot idzie przed inne
        const behind = (bySubject.get(s.id) ?? []).some((st) => missedLeft.has(st.task.id));
        // termin wypracowania: przedmiot idzie przed inne (pisanie nie może czekać na wolny dzień)
        const essayDue = !light && (s.family === 'polski' || s.family === 'angielski') && (() => {
          const last = lastEssay[s.id];
          const every = ESSAY_EVERY[s.family][phase.get(s.id) === 'nowe tematy' ? 0 : 1];
          return (!last || diffDays(date, last) >= every) && (bySubject.get(s.id) ?? []).some((st) => st.task.essay && gapOk(st, date));
        })();
        return { s: { ...s, priority: p }, score: p * (1 + gap) * (behind || essayDue ? 3 : 1) };
      })
      .sort((a, b) => b.score - a.score || b.s.priority - a.s.priority)
      .slice(0, slots)
      .map((x) => x.s);
    const freeStart = free();
    const prioSum = chosen.reduce((a, s) => a + s.priority, 0) || 1;
    const countTasks = () => day.items.filter((i) => i.taskId).length;

    for (const s of chosen) {
      if (free() <= 0) break;
      const budget = Math.max(Math.min(free(), 10), Math.floor((freeStart * s.priority) / prioSum));
      let spent = 0;
      const pool = (bySubject.get(s.id) ?? []).filter((st) => !has(taskRef(st.task.id)));
      const fits = (m: number) => spent + m <= budget && day.used + m <= day.available && countTasks() < MAX_TASKS_PER_DAY;
      const place = (st: SimTask, kind: 'zadanie' | 'powtórka' | 'wypracowanie', reason: string) => {
        const it = item({ ref: taskRef(st.task.id), kind, subjectId: s.id, topicId: st.task.topics[0] ?? null, taskId: st.task.id, minutes: st.task.minutes, reason });
        if (!push(it)) return false;
        spent += st.task.minutes;
        touch(st, date);
        const wk = `${weekStart(date)}:${s.id}:${st.task.topics[0]}`;
        weekTopic.set(wk, (weekTopic.get(wk) ?? 0) + 1);
        return true;
      };
      const ph = phase.get(s.id)!;
      // sprawdzenie jednej niesprawdzonej umiejętności z działu, który uczeń już zaczął
      const probe = (skipTopic: string | null) => {
        const t = tested.get(s.id);
        if (!input.skillOf || !input.skillNeed?.[s.id] || !t || (ph !== 'nowe tematy' && ph !== 'powtórka')) return;
        if (lastProbe[s.id] && diffDays(date, lastProbe[s.id]!) < PROBE_EVERY) return;
        const started = new Set([...t].map((x) => SKILL_BY_ID[x]?.topic).filter(Boolean));
        const cand = pool
          .filter((st) => !st.task.essay && st.srs.status === 'nowe' && !has(taskRef(st.task.id)) && gapOk(st, date) && fits(st.task.minutes))
          .map((st) => ({ st, sk: skillOf(st.task.id).find((x) => !t.has(x) && SKILL_BY_ID[x] && SKILL_BY_ID[x].topic !== skipTopic && started.has(SKILL_BY_ID[x].topic)) }))
          .filter((x) => x.sk)
          .sort((a, b) => a.st.task.minutes - b.st.task.minutes)[0];
        if (!cand) return;
        if (place(cand.st, 'zadanie', `Sprawdzenie umiejętności „${SKILL_BY_ID[cand.sk!].name}”: jeszcze nie wiemy, jak Ci idzie.`)) {
          lastProbe[s.id] = date;
          for (const x of skillOf(cand.st.task.id)) t.add(x);
        }
      };

      // 0. Zaległe zadania z ostatnich dni: najpierw.
      for (const st of pool) {
        const from = missedLeft.get(st.task.id);
        if (!from || !fits(st.task.minutes)) continue;
        if (place(st, st.srs.status === 'do powtórki' ? 'powtórka' : 'zadanie', `Zaległe z ${from.slice(8, 10)}.${from.slice(5, 7)}: nadrabiasz najpierw.`)) missedLeft.delete(st.task.id);
      }

      // 0b. Ostatnie 2 tygodnie: przegląd błędów (każde zadanie, które kiedyś poszło słabo, raz).
      if (ph === 'arkusze' && input.everWrong?.size) {
        const wrong = pool
          .filter((st) => !st.task.essay && input.everWrong!.has(st.task.id) && !finalReviewed.has(st.task.id) && gapOk(st, date) && !has(taskRef(st.task.id)))
          .sort((a, b) => (a.srs.lastPct ?? 0) - (b.srs.lastPct ?? 0));
        for (const st of wrong) {
          if (!fits(st.task.minutes)) continue;
          if (place(st, 'powtórka', 'Przegląd błędów przed maturą: to zadanie kiedyś poszło słabo.')) finalReviewed.add(st.task.id);
        }
      }

      // 1. Wypracowanie co ESSAY_EVERY dni (polski i angielski), między nimi plan wypracowania (polski).
      if ((s.family === 'polski' || s.family === 'angielski') && !light) {
        const last = lastEssay[s.id];
        const every = ESSAY_EVERY[s.family][ph === 'nowe tematy' ? 0 : 1];
        let wrote = false;
        if (!last || diffDays(date, last) >= every) {
          const essay = pool
            .filter((st) => st.task.essay && gapOk(st, date))
            .sort((a, b) => (a.lastTouched ?? '').localeCompare(b.lastTouched ?? ''))[0];
          if (essay && essay.task.minutes <= free() && countTasks() < MAX_TASKS_PER_DAY) {
            wrote = place(essay, 'wypracowanie', s.family === 'polski' ? (every === 7 ? 'Wypracowanie raz w tygodniu.' : 'Wypracowanie co kilka dni: przed maturą częściej.') : `Wypowiedź pisemna co ${every} dni.`);
          }
        }
        const sinceEssay = last ? diffDays(date, last) : null;
        if (!wrote && s.family === 'polski' && ph !== 'przegląd' && sinceEssay != null && sinceEssay >= 2 && (!lastEssayPlan || diffDays(date, lastEssayPlan) >= ESSAY_PLAN_EVERY) && fits(ESSAY_PLAN_MINUTES)) {
          if (push(item({ ref: essayPlanRef(date), kind: 'plan-wypracowania', subjectId: s.id, minutes: ESSAY_PLAN_MINUTES, reason: 'Plan wypracowania na czas: teza, argumenty z lektur, kontekst. Ćwiczy myślenie bez pisania całości.' }))) {
            spent += ESSAY_PLAN_MINUTES;
            lastEssayPlan = date;
          }
        }
      }

      // 2. Powtórki z terminem na dziś.
      const due = pool.filter((st) => !st.task.essay && isDue(st.srs, date)).sort((a, b) => (a.srs.nextReview! < b.srs.nextReview! ? -1 : 1));
      for (const st of due) {
        if (!fits(st.task.minutes)) continue;
        if ((st.srs.lastPct ?? 0) < 50) {
          // nieudana powtórka: inne zadanie z tego samego tematu
          const alt = pool.find((o) => o !== st && !o.task.essay && o.srs.status === 'nowe' && o.task.topics[0] === st.task.topics[0] && gapOk(o, date) && fits(o.task.minutes));
          if (alt) {
            if (place(alt, 'powtórka', 'Powtórka tematu innym zadaniem, bo ostatnio poszło słabo.')) {
              st.srs = { ...st.srs, nextReview: addDays(date, MIN_GAP) };
              continue;
            }
          }
        }
        if (!gapOk(st, date)) continue;
        place(st, 'powtórka', `Powtórka zadania, ostatni wynik ${st.srs.lastPct ?? 0}%.`);
      }

      // 3. Zadania według priorytetu tematów (w lżejszy dzień bez nowych zadań).
      if (light) continue;
      const prio = input.priorities[s.id] ?? {};

      // 3a. Dział tygodnia (faza „nowe tematy”): najpierw teoria, potem zadania od najłatwiejszych,
      // ok. 70% czasu przedmiotu, a po BLOCK_INTRO_TASKS zadaniach połowa. Reszta to po jednym zadaniu z wcześniejszych działów.
      const blk = ph === 'nowe tematy' ? pickBlock(s.id, date, pool) : null;
      if (blk) {
        const tref = `th:${s.id}:${blk.topic}`;
        const theoryDone = days.some((dd) => dd.items.some((i) => i.ref === tref));
        if (!theoryDone && input.theory?.[s.id]?.includes(blk.topic) && fits(12)) {
          if (push(item({ ref: tref, kind: 'teoria', subjectId: s.id, topicId: blk.topic, minutes: 12, reason: 'Nowy dział tygodnia: najpierw lekcja teorii z przykładem, potem zadania.' }))) spent += 12;
        }
        const known = blk.tasks >= BLOCK_INTRO_TASKS;
        const blockBudget = Math.max(15, Math.round(budget * (known ? BLOCK_SHARE_LATER : BLOCK_SHARE)));
        const inBlock = pool
          // nieudane powtórki obsługuje krok 2 (inne zadanie z tematu), a niezaplanowane jeszcze powtórki czekają na swój termin
          .filter((st) => !st.task.essay && st.task.topics[0] === blk.topic && !has(taskRef(st.task.id)) && gapOk(st, date) && st.srs.status !== 'zrobione' && (st.srs.status !== 'do powtórki' || (isDue(st.srs, date) && (st.srs.lastPct ?? 0) >= 50)))
          .sort((a, b) => Number(b.srs.status === 'do powtórki') - Number(a.srs.status === 'do powtórki') || weakFirst(a) - weakFirst(b) || a.task.minutes - b.task.minutes);
        let placedInBlock = 0;
        for (const st of inBlock) {
          if (spent + st.task.minutes > blockBudget || !fits(st.task.minutes)) continue;
          if (place(st, st.srs.status === 'do powtórki' ? 'powtórka' : 'zadanie', 'Dział tygodnia: zadania od łatwiejszych do trudniejszych.')) {
            blk.tasks++;
            placedInBlock++;
          }
        }
        if (!placedInBlock && input.practice?.[s.id]?.includes(blk.topic) && fits(8)) {
          const ref = `c:${s.id}:${blk.topic}:${date}`;
          if (push(item({ ref, kind: 'ćwiczenie', subjectId: s.id, topicId: blk.topic, minutes: 8, reason: 'Dział tygodnia: ćwiczenie z innymi liczbami.' }))) {
            spent += 8;
            blk.tasks++;
          }
        }
        // przeplatanie: po jednym zadaniu z działów już ćwiczonych (najdawniej i najsłabiej);
        // z takiego działu może przyjść też nowe zadanie, nie tylko powtórka (inaczej po pierwszym dniu brakuje zadań)
        const practicedTopics = new Set([...(input.practiced?.[s.id] ?? []), ...pool.filter((st) => st.lastTouched && st.lastTouched < date).map((st) => st.task.topics[0])]);
        practicedTopics.delete(blk.topic);
        const review = pool
          .filter((st) => !st.task.essay && st.task.topics[0] && practicedTopics.has(st.task.topics[0]) && !has(taskRef(st.task.id)) && gapOk(st, date) && st.srs.status !== 'zrobione' && (st.srs.status !== 'do powtórki' || (isDue(st.srs, date) && (st.srs.lastPct ?? 0) >= 50)))
          .sort((a, b) => Number(isDue(b.srs, date)) - Number(isDue(a.srs, date)) || need(b) - need(a) || (a.srs.lastPct ?? 100) - (b.srs.lastPct ?? 100) || (a.lastTouched ?? '').localeCompare(b.lastTouched ?? ''));
        const seenTopic = new Set<string>();
        for (const st of review) {
          if (seenTopic.has(st.task.topics[0]) || !fits(st.task.minutes)) continue;
          seenTopic.add(st.task.topics[0]);
          place(st, 'powtórka', need(st) >= WEAK ? 'Przeplatanie: słabsza albo dawno ćwiczona umiejętność z wcześniejszego działu.' : 'Przeplatanie: zadanie z wcześniejszego działu, żeby wiedza się utrwalała.');
          if (seenTopic.size >= (known ? 3 : 2)) break;
        }
        probe(blk.topic);
        // brak działów do powtórki (początek nauki): czas przedmiotu dopełniają zadania z działu tygodnia
        for (const st of inBlock) {
          if (has(taskRef(st.task.id)) || spent + st.task.minutes > budget || !fits(st.task.minutes)) continue;
          if (place(st, st.srs.status === 'do powtórki' ? 'powtórka' : 'zadanie', 'Dział tygodnia: zadania od łatwiejszych do trudniejszych.')) {
            blk.tasks++;
            placedInBlock++;
          }
        }
        // dział wyczerpany (brak zadań i wariantów): dalej zwykły wybór tematów
        if (placedInBlock || day.items.some((i) => i.kind === 'ćwiczenie' && i.topicId === blk.topic)) continue;
        blk.tasks = BLOCK_TASKS;
      }
      if (ph === 'powtórka') probe(null);
      const topicOrder = Object.keys(prio)
        .map((topicId) => {
          const seen = weekTopic.get(`${weekStart(date)}:${s.id}:${topicId}`) ?? 0;
          let p = prio[topicId] / (1 + seen);
          if (ph === 'powtórka') {
            const recent = pool.some((st) => st.task.topics[0] === topicId && st.lastTouched && diffDays(date, st.lastTouched) < 7);
            if (!recent) p *= 3; // każdy temat co najmniej raz w tygodniu
          }
          return { topicId, p };
        })
        .sort((a, b) => b.p - a.p);
      const extraTopics = [...new Set(pool.map((st) => st.task.topics[0]).filter((t) => t && !(t in prio)))];
      for (const t of extraTopics) topicOrder.push({ topicId: t, p: 0 });
      for (let round = 0; round < 2; round++) {
        for (const { topicId } of topicOrder) {
          if (!fits(2)) break;
          const inTopic = pool.filter((st) => !st.task.essay && st.task.topics[0] === topicId && !has(taskRef(st.task.id)) && gapOk(st, date) && st.srs.status !== 'zrobione');
          const cand =
            ph === 'nowe tematy'
              ? inTopic.find((st) => st.srs.status === 'nowe' && fits(st.task.minutes))
              : inTopic.filter((st) => st.srs.status === 'do powtórki' && fits(st.task.minutes)).sort((a, b) => (a.srs.lastPct ?? 0) - (b.srs.lastPct ?? 0))[0] ??
                inTopic.filter((st) => st.srs.status === 'nowe' && fits(st.task.minutes)).sort((a, b) => need(b) - need(a))[0];
          if (!cand) {
            // zadań CKE z tematu brak: wariant z innymi liczbami (raz dziennie na przedmiot)
            const ref = `c:${s.id}:${topicId}:${date}`;
            if (round === 0 && input.practice?.[s.id]?.includes(topicId) && !day.items.some((i) => i.kind === 'ćwiczenie' && i.subjectId === s.id) && fits(8)) {
              if (push(item({ ref, kind: 'ćwiczenie', subjectId: s.id, topicId, minutes: 8, reason: 'Ćwiczenie: ten sam typ zadania z innymi liczbami (zadania CKE z tego tematu już przerobione).' }))) spent += 8;
            }
            continue;
          }
          const reason =
            ph === 'nowe tematy'
              ? 'Temat, który daje dużo punktów na maturze albo słabo poszedł.'
              : ph === 'powtórka'
                ? 'Powtórka całości: najpierw tematy z najsłabszym wynikiem.'
                : 'Ostatnie tygodnie: zadania z tematów do poprawy.';
          place(cand, cand.srs.status === 'do powtórki' ? 'powtórka' : 'zadanie', reason);
        }
      }

      // 4. Pula przedmiotu wyczerpana: wracają zadania zrobione najdawniej (najpierw słabsze).
      if (spent === 0) {
        const done = pool
          .filter((st) => !st.task.essay && st.srs.status === 'zrobione' && gapOk(st, date) && !has(taskRef(st.task.id)))
          .sort((x, y) => (x.lastTouched ?? '').localeCompare(y.lastTouched ?? '') || (x.srs.lastPct ?? 0) - (y.srs.lastPct ?? 0));
        for (const st of done) {
          if (!fits(st.task.minutes)) continue;
          place(st, 'powtórka', 'Powtórka zadania zrobionego dawno temu.');
        }
      }
    }

    finalizeDay();
    days.push(day);
    if (date === input.today) todayBlocks = Object.fromEntries(Object.entries(block).map(([k, v]) => [k, { topic: v!.topic, start: v!.start }]));

    // Dzisiejsze wykonania wpływają na kolejne dni.
    if (date === input.today && input.doneToday) {
      for (const id of input.doneToday.tasks) {
        const st = sim.get(id);
        if (st && st.lastTouched !== date) touch(st, date);
      }
      for (const m of input.doneToday.mocks) mocksUsed.add(m);
      for (const s of input.doneToday.diagnosed) diagnosed.add(s);
    }
  }
  return { days, skipped, todayBlocks, blocks: Object.fromEntries(Object.entries(block).map(([k, v]) => [k, { topic: v!.topic, start: v!.start }])) };
}

function finish(day: DayPlan, ov: DayOverride | undefined) {
  if (ov?.order?.length) {
    const pos = new Map(ov.order.map((r, i) => [r, i]));
    day.items.sort((a, b) => (pos.get(a.ref) ?? 999) - (pos.get(b.ref) ?? 999));
  }
}

function item(p: Partial<PlanItem> & Pick<PlanItem, 'ref' | 'kind' | 'minutes' | 'reason'>): PlanItem {
  return { subjectId: null, topicId: null, taskId: null, examId: null, partId: null, manual: false, ...p };
}

/** Arkusz robiony najdawniej (gdy wszystkie są już rozwiązane). */
function oldestExam(exams: PlanExam[], subjectId: SubjectId, last: Map<string, string>): PlanExam | null {
  return exams.filter((e) => e.subjectId === subjectId).sort((a, b) => (last.get(a.id) ?? '').localeCompare(last.get(b.id) ?? '') || a.year - b.year)[0] ?? null;
}

/** Nierozwiązany arkusz przedmiotu: najpierw starsze (najnowsze zostają na koniec). */
export function pickExam(exams: PlanExam[], subjectId: SubjectId, used: Set<string>): PlanExam | null {
  const open = exams.filter((e) => e.subjectId === subjectId && e.parts.some((p) => !used.has(mockKey(e.id, p.id))));
  return open.sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))[0] ?? null;
}

/**
 * Propozycje zamiany: zadania z tego samego tematu (albo z innych tematów
 * przedmiotu), których nie ma w planie dnia i które nie były robione przez
 * ostatnie MIN_GAP dni. Kolejność: nowe, potem najsłabszy wynik.
 */
export function suggestTasks(
  tasks: PlanTask[],
  srs: Map<string, SrsState>,
  subjectId: SubjectId,
  topicId: string | null,
  exclude: Set<string>,
  date: string,
  n = 3,
): PlanTask[] {
  const ok = tasks.filter((t) => {
    if (!t.image || t.subjectId !== subjectId || exclude.has(t.id) || t.essay) return false;
    if (topicId && t.topics[0] !== topicId) return false;
    const s = srs.get(t.id);
    if (s?.status === 'zrobione') return false;
    return !s?.lastDate || diffDays(date, s.lastDate) >= MIN_GAP;
  });
  const rank = (t: PlanTask) => {
    const s = srs.get(t.id);
    return s ? 1 + (s.lastPct ?? 0) / 100 : 0;
  };
  return ok.sort((a, b) => rank(a) - rank(b) || a.minutes - b.minutes || a.id.localeCompare(b.id)).slice(0, n);
}

export function subjectsWithPhase(date: string, enabled: Record<SubjectId, boolean>): { s: SubjectDef; phase: Phase }[] {
  const list = SUBJECTS.filter((s) => enabled[s.id]);
  const first = list.map((s) => s.examDate).sort()[0];
  return list.map((s) => ({ s, phase: phaseFor(s.examDate, date, first) }));
}
