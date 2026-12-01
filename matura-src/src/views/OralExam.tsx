// Próbna matura ustna z polskiego: losowanie zestawu (pytanie jawne + zadanie 2 ze zbioru CKE),
// 15 minut przygotowania z notatką, nagrywana wypowiedź (do 10 min), rozmowa z „komisją”
// (pytania ogólne, do 5 min), odsłuch i samoocena według listy kryteriów.

import { useEffect, useMemo, useRef, useState } from 'react';
import { loadOral2Pack, ORAL, ORAL2, type OralQuestion, type OralTask2 } from '../store/books';
import { canRecord, getRecording, readAttempts, recorderMime, saveAttempt, saveRecording, type OralAttempt } from '../store/recordings';
import { fmtClock } from '../logic/format';
import { newId } from '../store/AppStore';
import { Sheetimg } from '../ui/TaskImage';
import { Banner, Confirm, useNow } from '../ui/common';
import { Icon } from '../ui/icons';
import { go, goBack } from '../ui/router';

const PREP = 15 * 60_000;
const TALK = 10 * 60_000;
const ASK = 5 * 60_000;

export const ORAL_CRITERIA: { group: string; text: string }[] = [
  { group: 'Stanowisko', text: 'W obu zadaniach od razu odpowiadam na pytanie wyraźną tezą.' },
  { group: 'Zadanie 1', text: 'Argumenty opieram na konkretach z lektury z pytania (sceny, postacie, cytaty).' },
  { group: 'Zadanie 1', text: 'Omawiam wybrany kontekst i pokazuję, co wnosi do tezy.' },
  { group: 'Zadanie 2', text: 'Odwołuję się do materiału z zadania (co w nim widać lub jest napisane).' },
  { group: 'Zadanie 2', text: 'Przywołuję inny tekst kultury albo utwór literacki i wiążę go z tezą.' },
  { group: 'Kompozycja', text: 'Wypowiedź ma wstęp, uporządkowane argumenty i wniosek.' },
  { group: 'Kompozycja', text: 'Mieszczę się w czasie i nie brakuje mi treści.' },
  { group: 'Język', text: 'Mówię poprawnie, bez kolokwializmów i powtórzeń, z terminami literackimi.' },
  { group: 'Rozmowa', text: 'Na pytania komisji odpowiadam pełnymi zdaniami i z uzasadnieniem.' },
];

const COMMITTEE = [
  'Jaki inny tekst kultury potwierdza Twoją tezę? Krótko go omów.',
  'Czy na ten problem można spojrzeć inaczej? Podaj kontrargument.',
  'Który argument uważasz za najmocniejszy i dlaczego?',
  'Jak ten problem wygląda we współczesnym świecie?',
  'Co do Twojej odpowiedzi wnosi wybrany kontekst?',
  'Czy zgadzasz się z postawą bohatera z Twojej wypowiedzi? Uzasadnij.',
  'Jaki związek ma materiał z zadania 2 z epoką, z której pochodzi?',
  'Jaki jeszcze jeden argument można by tu dodać?',
];

const pick = <T,>(a: T[], n: number): T[] => [...a].sort(() => Math.random() - 0.5).slice(0, n);

type Phase = 'start' | 'prep' | 'talk' | 'ask' | 'grade' | 'done';

/** Ekran blokady nie gaśnie w trakcie (Safari od iOS 16.4). */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let lock: { release(): Promise<void> } | null = null;
    const nav = navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } };
    void nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => void lock?.release().catch(() => {});
  }, [on]);
}

/** Nagrywanie mikrofonem; stop() oddaje plik. */
export function useRecorder() {
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const start = async (): Promise<boolean> => {
    setError(null);
    if (!canRecord()) {
      setError('Ta przeglądarka nie nagrywa dźwięku. Mów na głos i pilnuj czasu, ocena zadziała bez nagrania.');
      return false;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = recorderMime();
      const r = new MediaRecorder(stream.current, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.start(1000);
      rec.current = r;
      return true;
    } catch {
      setError('Brak dostępu do mikrofonu. Pozwól na mikrofon w ustawieniach przeglądarki albo ćwicz bez nagrania.');
      return false;
    }
  };
  const stop = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      const r = rec.current;
      const done = () => {
        stream.current?.getTracks().forEach((t) => t.stop());
        stream.current = null;
        rec.current = null;
        resolve(chunks.current.length ? new Blob(chunks.current, { type: r?.mimeType || 'audio/mp4' }) : null);
      };
      if (!r || r.state === 'inactive') return done();
      r.onstop = done;
      r.stop();
    });
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), []);
  return { start, stop, error };
}

function Clock({ left, label, over }: { left: number; label: string; over?: boolean }) {
  return (
    <div className={`ox-clock${over ? ' over' : ''}`} role="timer" aria-label={label}>
      <span className="small muted">{label}</span>
      <b className="tnum">{fmtClock(Math.max(0, left))}</b>
    </div>
  );
}

function SetCard({ q, z, img }: { q: OralQuestion; z: OralTask2 | null; img: string | null | undefined }) {
  return (
    <div className="stack">
      <section className="card stack-2">
        <span className="eyebrow">Zadanie 1 · pytanie jawne nr {q.nr}</span>
        <p className="ox-q">{q.tresc}</p>
        {q.lektura ? <span className="small muted">Lektura: {q.lektura}</span> : null}
      </section>
      {z ? (
        <section className="card stack-2">
          <span className="eyebrow">Zadanie 2 · zbiór CKE, nr {z.id}</span>
          <p className="ox-q">{z.polecenie}</p>
          {img ? <Sheetimg src={img} alt={`Materiał do zadania ${z.id}`} /> : img === undefined ? <p className="small muted">Ładowanie materiału…</p> : <p className="small muted">Materiał nie wczytał się. Sprawdź internet albo pobierz wszystko w Ustawieniach.</p>}
        </section>
      ) : null}
    </div>
  );
}

export function Player({ id, kind, label }: { id: string; kind: string; label: string }) {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let u: string | null = null;
    void getRecording(`${id}-${kind}`).then((b) => {
      u = b ? URL.createObjectURL(b) : null;
      setUrl(u);
    });
    return () => {
      if (u) URL.revokeObjectURL(u);
    };
  }, [id, kind]);
  if (url === undefined) return null;
  if (!url) return <p className="small muted">{label}: bez nagrania.</p>;
  return (
    <div className="stack-2">
      <span style={{ fontWeight: 600 }}>{label}</span>
      <audio controls src={url} preload="metadata" style={{ width: '100%' }} />
    </div>
  );
}

export function OralExam() {
  const [phase, setPhase] = useState<Phase>('start');
  const [id] = useState(() => newId('ustny'));
  const [q, setQ] = useState<OralQuestion | null>(() => (ORAL?.pytania.length ? pick(ORAL.pytania, 1)[0] : null));
  const [z, setZ] = useState<OralTask2 | null>(() => (ORAL2?.zadania.length ? pick(ORAL2.zadania, 1)[0] : null));
  const [img, setImg] = useState<string | null | undefined>(undefined);
  const [note, setNote] = useState('');
  const [t0, setT0] = useState(0);
  const [sec, setSec] = useState(0);
  const [secTalk, setSecTalk] = useState(0);
  const [checks, setChecks] = useState<boolean[]>(() => ORAL_CRITERIA.map(() => false));
  const [recording, setRecording] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const questions = useMemo(() => pick(COMMITTEE, 3), []);
  const rec = useRecorder();
  const running = phase === 'prep' || phase === 'talk' || phase === 'ask';
  const now = useNow(500, running);
  useWakeLock(running);

  useEffect(() => {
    if (!z) return;
    let alive = true;
    setImg(undefined);
    void loadOral2Pack().then((p) => alive && setImg(p?.zad[z.id] ?? null));
    return () => {
      alive = false;
    };
  }, [z]);

  const elapsed = running ? now - t0 : 0;
  const limit = phase === 'prep' ? PREP : phase === 'talk' ? TALK : ASK;
  const left = limit - elapsed;

  const beginTalk = async () => {
    setPhase('talk');
    setT0(Date.now());
    setRecording(await rec.start());
  };
  const endTalk = async () => {
    setSec(Math.round((Date.now() - t0) / 1000));
    const b = await rec.stop();
    if (b) await saveRecording(`${id}-w`, b);
    setPhase('ask');
    setT0(Date.now());
    setRecording(await rec.start());
  };
  const endAsk = async () => {
    setSecTalk(Math.round((Date.now() - t0) / 1000));
    const b = await rec.stop();
    if (b) await saveRecording(`${id}-r`, b);
    setRecording(false);
    setPhase('grade');
  };

  // koniec czasu: przygotowanie przechodzi w wypowiedź, wypowiedź i rozmowa kończą się same
  useEffect(() => {
    if (!running || left > 0) return;
    if (phase === 'prep') void beginTalk();
    else if (phase === 'talk') void endTalk();
    else if (phase === 'ask') void endAsk();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left <= 0, running, phase]);

  if (!q)
    return (
      <div className="page" style={{ maxWidth: 720 }}>
        <p className="muted">Pytania jawne pojawią się tutaj, gdy CKE je opublikuje.</p>
      </div>
    );

  const finish = () => {
    const a: OralAttempt = { id, at: Date.now(), nr: q.nr, z2: z?.id ?? null, note, sec, secTalk, checks };
    saveAttempt(a);
    setPhase('done');
  };
  const ok = checks.filter(Boolean).length;
  const step = { start: 0, prep: 1, talk: 2, ask: 3, grade: 4, done: 4 }[phase];

  return (
    <div className="focus">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={() => (running ? setConfirmExit(true) : goBack())}>
            <Icon name="zamknij" />
          </button>
          <span className="where">Próbna matura ustna</span>
          {running ? <Clock left={left} label={phase === 'prep' ? 'Przygotowanie' : phase === 'talk' ? 'Wypowiedź' : 'Rozmowa'} over={left < 60_000} /> : null}
        </div>
        <div className="focus-progress" aria-hidden="true">
          <i style={{ width: `${(step / 4) * 100}%` }} />
        </div>
      </header>
      <div className="focus-body">
        <div className="page ox" style={{ maxWidth: 760, margin: 0 }}>
          {phase === 'start' ? (
            <>
              <h1>Wylosowany zestaw</h1>
              <ol className="ox-steps small">
                <li>
                  <b>15 min</b> przygotowania do obu zadań, z notatką.
                </li>
                <li>
                  <b>do 10 min</b> wypowiedzi: najpierw zadanie 1, potem zadanie 2. Nagrywa się z mikrofonu.
                </li>
                <li>
                  <b>do 5 min</b> rozmowy: odpowiadasz na głos na 3 pytania „komisji”.
                </li>
                <li>Odsłuchujesz nagranie i oceniasz się według listy kryteriów.</li>
              </ol>
              <SetCard q={q} z={z} img={img} />
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-phone-block"
                  onClick={() => {
                    setPhase('prep');
                    setT0(Date.now());
                  }}
                >
                  Zacznij przygotowanie
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-phone-block"
                  onClick={() => {
                    setQ(pick(ORAL!.pytania, 1)[0]);
                    if (ORAL2?.zadania.length) setZ(pick(ORAL2.zadania, 1)[0]);
                  }}
                >
                  Wylosuj inny zestaw
                </button>
              </div>
              <p className="small muted">Ustaw telefon w trybie „Nie przeszkadzać”. Nie przełączaj aplikacji w trakcie: iPhone przerywa wtedy nagrywanie.</p>
            </>
          ) : null}

          {phase === 'prep' ? (
            <>
              <SetCard q={q} z={z} img={img} />
              <div className="field">
                <label htmlFor="ox-note">Notatka (masz ją przy sobie w trakcie wypowiedzi)</label>
                <textarea id="ox-note" className="textarea" style={{ minHeight: 200 }} value={note} onChange={(e) => setNote(e.target.value)} placeholder={'Zad. 1 – teza, 2 argumenty z lektury, kontekst\nZad. 2 – teza, materiał, inny tekst kultury\nWniosek'} />
              </div>
              <button type="button" className="btn btn-primary btn-phone-block" onClick={() => void beginTalk()}>
                <Icon name="mikrofon" size={20} /> Gotowe, zaczynam mówić
              </button>
            </>
          ) : null}

          {phase === 'talk' || phase === 'ask' ? (
            <>
              <div className={`ox-rec${recording ? ' on' : ''}`} aria-live="polite">
                <span className="ox-dot" aria-hidden="true" />
                <span>{recording ? 'Nagrywanie' : 'Bez nagrania: mów na głos'}</span>
                <span className="grow" />
                <button type="button" className="btn btn-primary btn-sm" onClick={() => void (phase === 'talk' ? endTalk() : endAsk())}>
                  <Icon name="stop" size={18} /> {phase === 'talk' ? 'Kończę wypowiedź' : 'Kończę rozmowę'}
                </button>
              </div>
              {rec.error ? <Banner tone="warn">{rec.error}</Banner> : null}
              {phase === 'talk' ? (
                <>
                  <p className="small muted">Najpierw zadanie 1, potem zadanie 2. Możesz zakończyć wcześniej.</p>
                  <SetCard q={q} z={z} img={img} />
                  {note.trim() ? (
                    <section className="card stack-2">
                      <span className="eyebrow">Twoja notatka</span>
                      <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{note}</p>
                    </section>
                  ) : null}
                </>
              ) : (
                <>
                  <h2>Pytania komisji</h2>
                  <p className="small muted">Odpowiedz na głos na każde pytanie, 1–2 minuty na pytanie.</p>
                  <ol className="ox-ask">
                    {questions.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ol>
                </>
              )}
            </>
          ) : null}

          {phase === 'grade' ? (
            <>
              <h1>Odsłuchaj i oceń się</h1>
              <p className="small muted tnum">
                Wypowiedź: {fmtClock(sec * 1000)} z 10:00 · rozmowa: {fmtClock(secTalk * 1000)}
                {sec < 6 * 60 ? ' · wypowiedź była krótka, na egzaminie wykorzystaj więcej czasu' : ''}
              </p>
              <section className="card stack">
                <Player id={id} kind="w" label="Wypowiedź" />
                <Player id={id} kind="r" label="Rozmowa" />
              </section>
              <section className="card flush list" aria-label="Kryteria samooceny">
                {ORAL_CRITERIA.map((c, i) => (
                  <label className="checkrow ox-crit" key={c.text}>
                    <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((cs) => cs.map((v, j) => (j === i ? e.target.checked : v)))} />
                    <span className="grow">
                      <span className="small muted">{c.group}</span>
                      <br />
                      {c.text}
                    </span>
                  </label>
                ))}
              </section>
              <p className="small muted">Lista opiera się na tym, co CKE ocenia na egzaminie ustnym (stanowisko, uzasadnienie, kompozycja, język, rozmowa). To samoocena, a nie punkty CKE.</p>
              <button type="button" className="btn btn-primary btn-phone-block" onClick={finish}>
                Zapisz wynik ({ok} z {ORAL_CRITERIA.length})
              </button>
            </>
          ) : null}

          {phase === 'done' ? (
            <>
              <section className="card res-hero stack-2">
                <span className="eyebrow">Próbna matura ustna</span>
                <b className="tnum" style={{ fontSize: '2.5rem', lineHeight: 1 }}>
                  {ok} z {ORAL_CRITERIA.length}
                </b>
                <span className="muted">kryteriów spełnionych</span>
              </section>
              {ok < ORAL_CRITERIA.length ? (
                <section className="card stack-2">
                  <h2>Do poprawy następnym razem</h2>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                    {ORAL_CRITERIA.filter((_, i) => !checks[i]).map((c) => (
                      <li key={c.text}>{c.text}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-phone-block" onClick={() => go({ name: 'ustny-pytanie', nr: q.nr })}>
                  Przygotuj pytanie {q.nr}
                </button>
                <button type="button" className="btn btn-secondary btn-phone-block" onClick={() => go('#ustny')}>
                  Wróć do listy
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
      {confirmExit ? (
        <Confirm
          title="Przerwać próbną maturę?"
          text="Nagranie i notatka z tego podejścia nie zostaną zapisane."
          ok="Przerwij"
          danger
          onCancel={() => setConfirmExit(false)}
          onOk={() => {
            void rec.stop();
            goBack();
          }}
        />
      ) : null}
    </div>
  );
}

/** Ostatnie podejścia na liście ustnego. */
export function OralAttempts() {
  const [list] = useState(readAttempts);
  if (!list.length) return null;
  return (
    <section className="stack-2">
      <h2>Twoje próby</h2>
      <div className="card flush list">
        {list.slice(0, 5).map((a) => (
          <details key={a.id} className="li ox-try">
            <summary className="row-between">
              <span>
                <b className="tnum">{a.checks.filter(Boolean).length}/{a.checks.length}</b>{' '}
                <span className="small muted">
                  pytanie {a.nr}
                  {a.z2 ? `, zad. 2: ${a.z2}` : ''} · {new Date(a.at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}
                </span>
              </span>
              <span className="small muted tnum">{fmtClock(a.sec * 1000)}</span>
            </summary>
            <div className="stack-2" style={{ paddingTop: 8 }}>
              <Player id={a.id} kind="w" label="Wypowiedź" />
              <Player id={a.id} kind="r" label="Rozmowa" />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
