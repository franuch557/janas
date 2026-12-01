// Matura ustna z angielskiego. Dwa tryby:
// - egzamin: zestaw w układzie CKE (rozmowa wstępna, odgrywanie roli, opis ilustracji, materiał
//   stymulujący); pytania egzaminującego czyta angielski głos, cała wypowiedź jest nagrywana,
//   na końcu odsłuch i samoocena,
// - pytania: losowe pytanie z wybranego działu, głos je czyta, nagrywasz odpowiedź i od razu odsłuchujesz.

import { useEffect, useMemo, useRef, useState } from 'react';
import { EN_ORAL_CRITERIA, PICTURES, ROLE_PLAYS, STIMULI, WARM_UP, type Picture, type RolePlay, type Stimulus } from '../data/ustnyAngielski';
import { newId } from '../store/AppStore';
import { saveRecording } from '../store/recordings';
import { fmtClock } from '../logic/format';
import { say, ttsSupported } from '../ui/TtsPlayer';
import { Banner, Confirm, Segmented, useNow } from '../ui/common';
import { Icon } from '../ui/icons';
import { goBack } from '../ui/router';
import { Player, useRecorder, useWakeLock } from './OralExam';

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

function Speak({ text, auto = true }: { text: string; auto?: boolean }) {
  const stop = useRef<() => void>(() => {});
  const play = () => {
    stop.current();
    const s = say(text, 'en');
    stop.current = s.stop;
  };
  useEffect(() => {
    if (auto && ttsSupported()) play();
    return () => stop.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return (
    <div className="eo-say">
      <p lang="en" className="eo-q">
        {text}
      </p>
      {ttsSupported() ? (
        <button type="button" className="btn btn-quiet btn-sm" onClick={play} aria-label="Odtwórz jeszcze raz">
          <Icon name="graj" size={16} /> Powtórz
        </button>
      ) : null}
    </div>
  );
}

type Step =
  | { kind: 'warm'; q: string; n: number }
  | { kind: 'role'; r: RolePlay; line: number }
  | { kind: 'pic'; p: Picture; q: number }
  | { kind: 'stim'; s: Stimulus; q: number };

function buildSet(): Step[] {
  const w = pick(WARM_UP);
  const r = pick(ROLE_PLAYS);
  const p = pick(PICTURES);
  const s = pick(STIMULI);
  return [
    ...w.questions.map((q, n) => ({ kind: 'warm' as const, q, n })),
    ...r.examiner.map((_, line) => ({ kind: 'role' as const, r, line })),
    { kind: 'pic' as const, p, q: -1 },
    ...p.questions.map((_, q) => ({ kind: 'pic' as const, p, q })),
    { kind: 'stim' as const, s, q: -1 },
    ...s.questions.map((_, q) => ({ kind: 'stim' as const, s, q })),
  ];
}

const TASK_NAME = { warm: 'Zadanie 1: rozmowa wstępna', role: 'Zadanie 2: rozmowa z odgrywaniem roli', pic: 'Zadanie 3: opis ilustracji i pytania', stim: 'Zadanie 4: wypowiedź na podstawie materiału' };

function Exam({ onExit }: { onExit: () => void }) {
  const [steps] = useState(buildSet);
  const [i, setI] = useState(-1);
  const [t0, setT0] = useState(0);
  const [id] = useState(() => newId('eo'));
  const [recOn, setRecOn] = useState(false);
  const [done, setDone] = useState(false);
  const [checks, setChecks] = useState(() => EN_ORAL_CRITERIA.map(() => false));
  const [confirm, setConfirm] = useState(false);
  const rec = useRecorder();
  const running = i >= 0 && !done;
  const now = useNow(1000, running);
  useWakeLock(running);
  const st = steps[i];

  const start = async () => {
    setI(0);
    setT0(Date.now());
    setRecOn(await rec.start());
  };
  const finish = async () => {
    const b = await rec.stop();
    if (b) await saveRecording(`${id}-eo`, b);
    setDone(true);
  };

  if (i < 0)
    return (
      <div className="stack">
        <h1>Egzamin ustny: zestaw</h1>
        <ol className="ox-steps small">
          <li>
            <b>Rozmowa wstępna:</b> 3 pytania egzaminującego.
          </li>
          <li>
            <b>Rozmowa z odgrywaniem roli:</b> sytuacja i 4 kwestie do omówienia.
          </li>
          <li>
            <b>Opis ilustracji</b> i 3 pytania (ilustracja jest opisana słowami).
          </li>
          <li>
            <b>Materiał stymulujący:</b> wybór jednej z 3 propozycji z uzasadnieniem i 2 pytania.
          </li>
        </ol>
        <p className="small muted">Cały egzamin trwa ok. 15 minut. Pytania czyta angielski głos telefonu, a Twoja wypowiedź się nagrywa. Szczegóły zasad sprawdź w Informatorze CKE.</p>
        <div>
          <button type="button" className="btn btn-primary btn-phone-block" onClick={() => void start()}>
            <Icon name="mikrofon" size={20} /> Zacznij egzamin
          </button>
        </div>
      </div>
    );

  if (done)
    return (
      <div className="stack">
        <h1>Odsłuchaj i oceń się</h1>
        <p className="small muted tnum">Czas: {fmtClock(now - t0)}</p>
        <section className="card">
          <Player id={id} kind="eo" label="Nagranie egzaminu" />
        </section>
        <section className="card flush list" aria-label="Kryteria samooceny">
          {EN_ORAL_CRITERIA.map((c, k) => (
            <label className="checkrow ox-crit" key={c}>
              <input type="checkbox" checked={checks[k]} onChange={(e) => setChecks((x) => x.map((v, j) => (j === k ? e.target.checked : v)))} />
              <span className="grow">{c}</span>
            </label>
          ))}
        </section>
        <p className="small">
          Spełnione: <b className="tnum">{checks.filter(Boolean).length} z {EN_ORAL_CRITERIA.length}</b>. Kryteria opierają się na tym, co ocenia CKE (realizacja zadań, zakres i poprawność środków językowych, wymowa, płynność); to samoocena, nie punkty CKE.
        </p>
        <div>
          <button type="button" className="btn btn-primary btn-phone-block" onClick={onExit}>
            Zakończ
          </button>
        </div>
      </div>
    );

  const last = i >= steps.length - 1;
  const next = () => (last ? void finish() : setI((x) => x + 1));
  return (
    <div className="stack">
      <div className={`ox-rec${recOn ? ' on' : ''}`}>
        <span className="ox-dot" aria-hidden="true" />
        <span>{recOn ? 'Nagrywanie' : 'Bez nagrania'}</span>
        <span className="grow" />
        <span className="tnum muted">{fmtClock(now - t0)}</span>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirm(true)}>
          Przerwij
        </button>
      </div>
      {rec.error ? <Banner tone="warn">{rec.error}</Banner> : null}
      <span className="eyebrow">{TASK_NAME[st.kind]}</span>
      {st.kind === 'warm' ? (
        <section className="card stack-2">
          <span className="small muted">
            Pytanie {st.n + 1} z 3. Odpowiedz 2–3 zdaniami.
          </span>
          <Speak text={st.q} />
        </section>
      ) : st.kind === 'role' ? (
        <section className="card stack-2">
          <p style={{ margin: 0 }}>{st.r.situation}</p>
          <ul className="small" style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {st.r.points.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <span className="small muted">Egzaminujący ({st.line + 1} z {st.r.examiner.length}):</span>
          <Speak text={st.r.examiner[st.line]} />
        </section>
      ) : st.kind === 'pic' ? (
        <section className="card stack-2">
          <p className="eo-scene">{st.p.scene}</p>
          {st.q < 0 ? <Speak text="Please describe the picture." /> : <Speak text={st.p.questions[st.q]} />}
          {st.q < 0 ? <span className="small muted">Opisz: kto, gdzie, co robi, jak się czuje. Ok. 1 minuty.</span> : null}
        </section>
      ) : (
        <section className="card stack-2">
          <p style={{ margin: 0 }}>{st.s.task}</p>
          <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {st.s.options.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {st.q < 0 ? <Speak text="Which option would you choose and why? Why have you rejected the other options?" /> : <Speak text={st.s.questions[st.q]} />}
        </section>
      )}
      <button type="button" className="btn btn-primary btn-phone-block" onClick={next}>
        {last ? 'Zakończ egzamin' : 'Dalej'}
      </button>
      {confirm ? (
        <Confirm
          title="Przerwać egzamin?"
          text="Nagranie nie zostanie zapisane."
          ok="Przerwij"
          danger
          onCancel={() => setConfirm(false)}
          onOk={() => {
            void rec.stop();
            onExit();
          }}
        />
      ) : null}
    </div>
  );
}

function Practice() {
  const topics = useMemo(() => WARM_UP.map((w) => w.topic), []);
  const [topic, setTopic] = useState<string>('losowo');
  const draw = (tp: string) => {
    const w = tp === 'losowo' ? pick(WARM_UP) : WARM_UP.find((x) => x.topic === tp)!;
    return { topic: w.topic, q: pick(w.questions) };
  };
  const [cur, setCur] = useState(() => draw('losowo'));
  const [n, setN] = useState(0);
  const [rec, setRec] = useState<'off' | 'on' | 'done'>('off');
  const [id] = useState(() => newId('eoq'));
  const recorder = useRecorder();
  const now = useNow(500, rec === 'on');
  const [t0, setT0] = useState(0);
  const key = `${id}-${n}`;
  const next = (tp = topic) => {
    void recorder.stop();
    setRec('off');
    setCur(draw(tp));
    setN((x) => x + 1);
  };
  return (
    <div className="stack">
      <div className="field">
        <label htmlFor="eo-topic">Dział</label>
        <select
          id="eo-topic"
          className="input"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            next(e.target.value);
          }}
        >
          <option value="losowo">Losowo</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <section className="card stack-2">
        <span className="eyebrow">{cur.topic}</span>
        <Speak key={n} text={cur.q} />
        <span className="small muted">Odpowiedz na głos 3–4 zdaniami: odpowiedź, powód, przykład z życia.</span>
      </section>
      {recorder.error ? <Banner tone="warn">{recorder.error}</Banner> : null}
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        {rec === 'off' ? (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              if (await recorder.start()) {
                setRec('on');
                setT0(Date.now());
              }
            }}
          >
            <Icon name="mikrofon" size={18} /> Nagraj odpowiedź
          </button>
        ) : rec === 'on' ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              const b = await recorder.stop();
              if (b) await saveRecording(`${key}-q`, b);
              setRec('done');
            }}
          >
            <Icon name="stop" size={18} /> Stop ({fmtClock(now - t0)})
          </button>
        ) : null}
        <button type="button" className="btn btn-primary" onClick={() => next()}>
          Następne pytanie
        </button>
      </div>
      {rec === 'done' ? <Player key={key} id={key} kind="q" label="Twoja odpowiedź" /> : null}
    </div>
  );
}

export function EnOralView() {
  const [mode, setMode] = useState<'egzamin' | 'pytania'>('egzamin');
  const [run, setRun] = useState(0);
  return (
    <div className="focus">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={goBack}>
            <Icon name="zamknij" />
          </button>
          <span className="where">Ustny angielski</span>
        </div>
      </header>
      <div className="focus-body">
        <div className="page stack" style={{ maxWidth: 720, margin: 0 }}>
          <Segmented label="Tryb" options={['egzamin', 'pytania'] as const} value={mode} onChange={setMode} render={(v) => (v === 'egzamin' ? 'Cały egzamin' : 'Ćwicz pytania')} />
          {mode === 'egzamin' ? <Exam key={run} onExit={() => setRun((x) => x + 1)} /> : <Practice />}
        </div>
      </div>
    </div>
  );
}
