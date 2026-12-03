// Wszystko, co wynika ze stanu ucznia i katalogu: historia zadań, seria,
// biegłość, prognoza, diagnozy i plan. Liczone w jednym miejscu (useMemo).

import { topicLevel } from '../logic/levels';
import { readBlocks } from '../logic/planHistory';

/** Działy matematyki z lekcją teorii (pliki data/teoria-matematyka/<dział>.md). */
const THEORY_MATH = Object.keys(import.meta.glob('../../data/teoria-matematyka/*.md', { query: '?raw', import: 'default' })).map((k) => k.split('/').pop()!.replace(/\.md$/, ''));
import { SUBJECTS, type DayPlan, type LocalData, type PlanItem, type ResultEvent, type SessionEvent, type SubjectId, type UserTask } from '../model';
import { examMinutes, examPartIds, NEW_FORMULA_EXTRA, taskLabel, type CkeExam, type CkeTask } from '../logic/cke';
import { activeEvents, streak, studyDays, studySeconds, taskRecords, type ActiveEvents, type TaskRecord } from '../logic/events';
import { forecast, forecastCalibration, isDiagnosed, masteryMap, mockInputs, subjectPrior, type Forecast, type TopicMastery, weakBoost } from '../logic/mastery';
import { memoryBoost } from '../logic/memory';
import { computeWeights, topicPriority, topicStats } from '../logic/weights';
import { currentStage, targetFactor, tierFactor } from '../logic/tiers';
import { GENERATORS } from '../logic/variants';
import { blendTopicMastery, skillNeedMap, skillRatings, taskInfo, topicFromSkills, type SkillRating } from '../logic/skillRating';

/** Tematy z wariantami zadań (dla planu). */
const PRACTICE_TOPICS: Partial<Record<SubjectId, string[]>> = {};
for (const g of GENERATORS) (PRACTICE_TOPICS[g.subjectId] ??= []).includes(g.topic) || PRACTICE_TOPICS[g.subjectId]!.push(g.topic);
import { missedTasks, readPlanHistory } from '../logic/planHistory';
import { buildPlan, mockKey, type PlanExam, type PlanResult, type PlanTask } from '../logic/planner';
import { selectDiagnosis, DIAGNOSIS_MINUTES, type DiagnosisSelection } from '../logic/diagnosis';
import { topicsFor } from '../data/taxonomy';
import type { SrsState } from '../logic/srs';
import type { PackState } from './catalog';

export interface AppTask extends CkeTask {
  label: string;
  user?: UserTask;
}

export interface DoneInfo {
  pts: number | null;
  max: number | null;
  at: number;
  eventId: string;
}

export interface Derived {
  today: string;
  exams: CkeExam[];
  examById: Map<string, CkeExam>;
  tasks: Map<string, AppTask>;
  packs: Record<string, PackState>;
  packsLoading: boolean;
  packsError: boolean;
  active: ActiveEvents;
  records: Map<string, TaskRecord>;
  days: Set<string>;
  streak: number;
  studySec: number;
  mastery: Record<SubjectId, Record<string, TopicMastery>>;
  /** Poziom umiejętności z matematyki (wspólny dla podstawy i rozszerzenia). */
  skills: Record<string, SkillRating>;
  weights: Record<SubjectId, Record<string, number>>;
  priorities: Record<SubjectId, Record<string, number>>;
  forecast: Record<SubjectId, Forecast>;
  diagnosed: Set<SubjectId>;
  diagnosis: Record<SubjectId, DiagnosisSelection>;
  plannable: PlanTask[];
  srsBefore: Map<string, SrsState>;
  plan: PlanResult;
  todayPlan: DayPlan | null;
  /** Zadania dostępne do rozwiązania (z obrazem) w przedmiocie. */
  available: Record<SubjectId, AppTask[]>;
  /** Wykonanie pozycji planu danego dnia. */
  doneOf: (date: string, item: PlanItem) => DoneInfo | null;
  inProgress: (item: PlanItem) => boolean;
}

export function userTaskToApp(u: UserTask): AppTask {
  return {
    id: u.id,
    examId: '',
    subjectId: u.subjectId,
    nr: '',
    maxPoints: u.maxPoints,
    type: 'otwarte',
    auto: false,
    answer: null,
    topics: [u.topicId],
    summary: u.text ? u.text.slice(0, 120) : null,
    context: null,
    audio: null,
    alternative: null,
    essay: null,
    rubric: null,
    partId: null,
    minutes: Math.max(5, u.maxPoints * 4),
    year: 0,
    session: '',
    label: u.source === 'zadania.info' ? `zadania.info ${u.ref}`.trim() : u.ref || 'Zadanie dodane',
    user: u,
  };
}

/** Wszystko poza stanem sesji (sesje zmieniają się przy każdym kliknięciu odpowiedzi). */
export function derive(data: Pick<LocalData, 'stan' | 'events' | 'memory' | 'cards'>, exams: CkeExam[], packs: Record<string, PackState>, today: string): Omit<Derived, 'inProgress'> {
  const stan = data.stan;
  const examById = new Map(exams.map((e) => [e.id, e]));
  const tasks = new Map<string, AppTask>();
  for (const e of exams) for (const t of e.tasks) tasks.set(t.id, { ...t, label: taskLabel(t) });
  for (const u of stan.userTasks) tasks.set(u.id, userTaskToApp(u));

  const withTasks = exams.filter((e) => e.tasks.length > 0);
  const packsLoading = withTasks.some((e) => (packs[e.id] ?? 'ladowanie') === 'ladowanie');
  const packsError = !packsLoading && withTasks.length > 0 && withTasks.every((e) => packs[e.id] === 'blad');
  const reported = new Set(stan.reported);
  const hasImage = (t: AppTask) => (t.user ? !!t.user.imageId || !!t.user.text : packs[t.examId] === 'jest');

  const active = activeEvents(data.events);
  const records = taskRecords(active.results);
  const before = taskRecords(active.results, today);
  const srsBefore = new Map<string, SrsState>([...before].map(([k, v]) => [k, v.srs]));
  const days = studyDays(active);

  const skills = skillRatings(active.results, { today });
  const mastery = {} as Derived['mastery'];
  const weights = {} as Derived['weights'];
  const priorities = {} as Derived['priorities'];
  const fc = {} as Derived['forecast'];
  const diagnosed = new Set<SubjectId>();
  const diagnosis = {} as Derived['diagnosis'];
  const available = {} as Derived['available'];
  for (const s of SUBJECTS) {
    const topics = topicsFor(s.family, s.level);
    // wagi tematów tylko z arkuszy formuły 2023 (zbiór zadań i stara formuła mają inne proporcje działów)
    const ex = exams.filter((e) => e.subjectId === s.id && e.session !== 'zbiór' && (e.year >= 2023 || NEW_FORMULA_EXTRA.has(e.session)));
    const w = computeWeights(topicStats(ex, topics), 'bazowo');
    weights[s.id] = w;
    const m = masteryMap(active.results, s.id, topics.map((t) => t.id));
    // matematyka: jedna ocena działu, z zadań i z umiejętności (Elo) razem
    if (s.family === 'matematyka') {
      for (const t of topics) {
        const b = blendTopicMastery(m[t.id], topicFromSkills(skills, t.id, s.level === 'rozszerzony' ? 'R' : 'P'));
        if (b) m[t.id] = b;
      }
    }
    mastery[s.id] = m;
    const p: Record<string, number> = {};
    // matematyka: kolejność działów z tier-list matemaks.pl (etapy, następny po opanowaniu poprzedniego)
    const stage = currentStage(s.id, m);
    for (const t of topics) p[t.id] = topicPriority(w[t.id] ?? 0, m[t.id]?.value ?? null, weakBoost(active.results, s.id, t.id, today) + memoryBoost(data.memory, s.id, t.id), undefined) * tierFactor(s.id, t.id, stage) * targetFactor(s.id, t.id, stan.targets?.[s.id]);
    priorities[s.id] = p;
    if (isDiagnosed(active.sessions, s.id)) diagnosed.add(s.id);
    fc[s.id] = forecast(w, m, diagnosed.has(s.id), { prior: subjectPrior(active.results, s.id), mocks: mockInputs(active.sessions, s.id, today), calibration: forecastCalibration(active.results, active.sessions, s.id, w) });
    const avail = [...tasks.values()].filter((t) => t.subjectId === s.id && hasImage(t) && !reported.has(t.id));
    available[s.id] = avail;
    const order = Object.entries(p).sort((a, b) => b[1] - a[1]).map(([k]) => k);
    diagnosis[s.id] = selectDiagnosis(avail.filter((t) => !t.user && !t.text), order);
  }

  const plannable: PlanTask[] = SUBJECTS.flatMap((s) =>
    available[s.id].filter((t) => t.topics.length > 0 && (!t.user || !!t.user.imageId)).map((t) => ({ id: t.id, subjectId: t.subjectId, topics: t.topics, minutes: t.minutes, essay: !!t.essay, image: true })),
  );
  const planExams: PlanExam[] = exams
    .filter((e) => e.complete && packs[e.id] === 'jest')
    .map((e) => ({ id: e.id, subjectId: e.subjectId, year: e.year, parts: examPartIds(e).map((id) => ({ id, minutes: examMinutes(e, id) })) }));

  const mocksDone = new Set<string>();
  const diagnosedBefore = new Set<SubjectId>();
  const doneToday = { tasks: [] as string[], mocks: [] as string[], diagnosed: [] as SubjectId[] };
  for (const s of active.sessions) {
    if (s.mode === 'arkusz' && s.exam) {
      if (s.d < today) mocksDone.add(mockKey(s.exam, s.part));
      else doneToday.mocks.push(mockKey(s.exam, s.part));
    }
    if (s.mode === 'diagnoza') {
      if (s.d < today) diagnosedBefore.add(s.subj);
      else doneToday.diagnosed.push(s.subj);
    }
  }
  for (const r of active.results) if (r.d >= today) doneToday.tasks.push(r.task);
  const lastStudied: Partial<Record<SubjectId, string>> = {};
  for (const r of active.results) if (r.d < today && (!lastStudied[r.subj] || lastStudied[r.subj]! < r.d)) lastStudied[r.subj] = r.d;

  const diagnosisMinutes: Partial<Record<SubjectId, number>> = {};
  for (const s of SUBJECTS) if (diagnosis[s.id].enough) diagnosisMinutes[s.id] = Math.max(DIAGNOSIS_MINUTES, diagnosis[s.id].minutes);

  const plan = buildPlan({
    today,
    enabled: stan.enabled,
    dayMinutes: stan.dayMinutes,
    lessons: stan.lessons,
    practice: PRACTICE_TOPICS,
    overrides: stan.overrides,
    tasks: plannable,
    exams: planExams,
    srs: srsBefore,
    mocksDone,
    diagnosed: diagnosedBefore,
    diagnosisMinutes,
    doneToday,
    priorities,
    lastStudied,
    cardsDue: (date) => data.cards.filter((c) => !c.deleted && (date === today ? c.due <= date || c.reviewedOn === date : c.due === date)).length,
    missed: missedTasks(readPlanHistory(), today, active.results),
    everWrong: new Set(active.results.filter((r) => r.max > 0 && r.d < today && (r.pts / r.max) * 100 < 70).map((r) => r.task)),
    theory: { 'mat-p': THEORY_MATH, 'mat-r': THEORY_MATH },
    practiced: Object.fromEntries(SUBJECTS.map((s) => [s.id, Object.keys(mastery[s.id] ?? {}).filter((t) => ['ćwiczony', 'opanowany'].includes(topicLevel(active.results, s.id, t, mastery[s.id][t]?.value ?? null, today)))])),
    blocks: readBlocks() as Partial<Record<SubjectId, { topic: string; start: string }>>,
    skillOf: (id) => taskInfo(id)?.skills ?? [],
    skillNeed: { 'mat-p': skillNeedMap(skills, 'P'), 'mat-r': skillNeedMap(skills, 'R') },
    lastEssayPlan: active.ticks.filter((t) => t.ref.startsWith('pw:') && t.d < today).reduce<string | null>((a, t) => (!a || t.d > a ? t.d : a), null),
    lastQuiz: active.results.filter((r) => r.src === 'sprawdzian' && r.d <= today).reduce<string | null>((a, r) => (!a || r.d > a ? r.d : a), null),
  });

  const resultsByDay = new Map<string, ResultEvent[]>();
  for (const r of active.results) {
    const l = resultsByDay.get(r.d) ?? [];
    l.push(r);
    resultsByDay.set(r.d, l);
  }
  const sessionsByDay = new Map<string, SessionEvent[]>();
  for (const s of active.sessions) {
    const l = sessionsByDay.get(s.d) ?? [];
    l.push(s);
    sessionsByDay.set(s.d, l);
  }
  const doneOf = (date: string, it: PlanItem): DoneInfo | null => {
    if (it.taskId) {
      const t = tasks.get(it.taskId);
      const ids = new Set([it.taskId]);
      if (t?.alternative) for (const o of tasks.values()) if (o.examId === t.examId && o.alternative === t.alternative) ids.add(o.id);
      const r = (resultsByDay.get(date) ?? []).filter((x) => ids.has(x.task)).slice(-1)[0];
      return r ? { pts: r.pts, max: r.max, at: r.at, eventId: r.id } : null;
    }
    if (it.kind === 'ćwiczenie') {
      const r = (resultsByDay.get(date) ?? []).filter((x) => x.src === 'ćwiczenie' && x.subj === it.subjectId && x.topics.includes(it.topicId ?? '')).slice(-1)[0];
      return r ? { pts: r.pts, max: r.max, at: r.at, eventId: r.id } : null;
    }
    if (it.kind === 'arkusz') {
      const s = (sessionsByDay.get(date) ?? []).filter((x) => x.mode === 'arkusz' && x.exam === it.examId && (x.part ?? null) === (it.partId ?? null)).slice(-1)[0];
      return s ? { pts: s.pts, max: s.max, at: s.at, eventId: s.id } : null;
    }
    if (it.kind === 'diagnoza') {
      const s = (sessionsByDay.get(date) ?? []).filter((x) => x.mode === 'diagnoza' && x.subj === it.subjectId).slice(-1)[0];
      return s ? { pts: s.pts, max: s.max, at: s.at, eventId: s.id } : null;
    }
    if (it.kind === 'test') {
      const r = (resultsByDay.get(date) ?? []).filter((x) => x.src === 'sprawdzian').slice(-1)[0];
      return r ? { pts: r.pts, max: r.max, at: r.at, eventId: r.id } : null;
    }
    const t = active.ticks.filter((x) => x.d === date && x.ref === it.ref).slice(-1)[0];
    return t ? { pts: null, max: null, at: t.at, eventId: t.id } : null;
  };
  return {
    today,
    exams,
    examById,
    tasks,
    packs,
    packsLoading,
    packsError,
    active,
    records,
    days,
    streak: streak(days, today),
    studySec: studySeconds(active),
    mastery,
    skills,
    weights,
    priorities,
    forecast: fc,
    diagnosed,
    diagnosis,
    plannable,
    srsBefore,
    plan,
    todayPlan: plan.days.find((d) => d.date === today) ?? null,
    available,
    doneOf,
  };
}

/** Czy pozycja planu ma trwającą sesję (arkusz, diagnoza, wypracowanie). */
export function makeInProgress(sessions: LocalData['sessions']): (it: PlanItem) => boolean {
  const running = Object.values(sessions).filter((s) => s.status !== 'koniec');
  return (it: PlanItem) =>
    running.some((s) =>
      it.kind === 'arkusz'
        ? s.mode === 'arkusz' && s.examId === it.examId && (s.partId ?? null) === (it.partId ?? null)
        : it.kind === 'diagnoza'
          ? s.mode === 'diagnoza' && s.subjectId === it.subjectId
          : it.kind === 'wypracowanie'
            ? s.mode === 'wypracowanie' && s.taskIds.includes(it.taskId ?? '')
            : false,
    );
}
