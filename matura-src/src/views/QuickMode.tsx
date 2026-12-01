// Tryb „5 minut” i „10 minut”: szybkie zadania zamknięte z najsłabszych tematów (3 albo 6) i fiszki.

import { FormulasButton } from '../ui/Formulas';
import { useMemo, useState } from 'react';
import { subjectDef } from '../model';
import { useStore } from '../store/AppStore';
import { pickQuickCards, pickQuickTasks } from '../logic/quick';
import { scoreClosed } from '../logic/scoring';
import { fmtClock } from '../logic/format';
import { AnswerCard, checkMessage } from '../ui/AnswerCard';
import { TaskSheet } from '../ui/TaskImage';
import { Empty, SubjectTag, useNow } from '../ui/common';
import { Icon } from '../ui/icons';
import { goBack } from '../ui/router';
import { CardReview, fiszek } from './Flashcards';
import { WhyCorrect } from './explainParts';
import { zadan } from '../logic/format';
import { BOOKS, bookQuiz } from '../store/books';
import { bookRecords, lqRef, parseLq } from '../logic/bookReview';
import { isDue } from '../logic/srs';
import { checkBookAnswer, type QuizVerdict } from '../logic/bookQuiz';
import { MathText } from '../ui/MathText';
import { ChoiceQuiz } from './choiceQuiz';

type BookQ = { book: string; title: string; i: number; q: string; a: string; options?: string[]; ok?: number; why?: string };

/** Pytania z lektur: najpierw te do powtórki, potem z lektur już zaczętych, na końcu losowe. */
function pickBookQuestions(ticks: Parameters<typeof bookRecords>[0], today: string, n: number): BookQ[] {
  if (n <= 0) return [];
  const recs = bookRecords(ticks);
  const title = (id: string) => BOOKS.find((b) => b.id === id)?.tytul ?? id;
  const at = (book: string, i: number): BookQ | null => {
    const q = bookQuiz(book)[i];
    return q ? { book, title: title(book), i, ...q } : null;
  };
  const out: BookQ[] = [];
  for (const [k, r] of recs) {
    if (out.length >= n) break;
    const p = parseLq(k);
    if (p && isDue(r, today)) {
      const x = at(p.book, p.i);
      if (x) out.push(x);
    }
  }
  const pool = BOOKS.filter((b) => b.obowiazkowa && bookQuiz(b.id).length);
  const started = pool.filter((b) => [...recs.keys()].some((k) => k.startsWith(`lq:${b.id}:`)));
  for (const list of [started, pool]) {
    for (const b of [...list].sort(() => Math.random() - 0.5)) {
      if (out.length >= n) break;
      const qs = bookQuiz(b.id);
      const i = Math.floor(Math.random() * qs.length);
      if (!recs.has(`lq:${b.id}:${i}`) || list === pool) {
        const x = at(b.id, i);
        if (x && !out.some((o) => o.book === x.book && o.i === x.i)) out.push(x);
      }
    }
  }
  return out.slice(0, n);
}

function BookQuestion({ q, onDone }: { q: BookQ; onDone: (ok: boolean) => void }) {
  const { tick } = useStore();
  const [text, setText] = useState('');
  const [verdict, setVerdict] = useState<QuizVerdict | null>(null);
  const [own, setOwn] = useState<boolean | null>(null);
  const ok = own ?? verdict === 'dobrze';
  return (
    <div className="stack">
      <div className="meta">
        <span className="small muted">Pytanie z lektury</span>
        <SubjectTag id="pol-p" />
        <span className="small muted">{q.title}</span>
      </div>
      {q.options ? (
        <section className="card">
          <ChoiceQuiz
            item={q}
            onNext={(o) => {
              tick(lqRef(q.book, q.i, o));
              onDone(o);
            }}
          />
        </section>
      ) : (
      <>
      <section className="card stack-2">
        <label htmlFor="qm-bq" style={{ fontWeight: 600 }}>
          <MathText text={q.q} />
        </label>
        <textarea id="qm-bq" className="textarea" rows={2} value={text} readOnly={!!verdict} onChange={(e) => setText(e.target.value)} placeholder="Twoja odpowiedź…" />
        {verdict ? (
          <>
            <div className={`feedback ${ok ? 'ok' : 'bad'} reveal`} aria-live="polite">
              <Icon name={ok ? 'ok' : 'zle'} />
              <span>{verdict === 'dobrze' ? 'Dobrze.' : verdict === 'czesciowo' ? 'Częściowo.' : 'Do powtórki.'}</span>
            </div>
            <p className="small" style={{ margin: 0 }}>
              <b>Odpowiedź z opracowania:</b> <MathText text={q.a} />
            </p>
            {verdict !== 'dobrze' ? (
              <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOwn(!ok)}>
                {ok ? 'Jednak źle' : 'Moja odpowiedź też jest dobra'}
              </button>
            ) : null}
          </>
        ) : null}
      </section>
      {verdict ? (
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => {
            tick(lqRef(q.book, q.i, ok));
            onDone(ok);
          }}
        >
          Dalej
        </button>
      ) : (
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className="btn btn-primary grow" disabled={!text.trim()} onClick={() => setVerdict(checkBookAnswer(text, q.a).verdict)}>
            Sprawdź
          </button>
          <button type="button" className="btn btn-quiet" onClick={() => setVerdict('zle')}>
            Nie wiem
          </button>
        </div>
      )}
      </>
      )}
    </div>
  );
}

export function QuickMode({ minutes = 5 }: { minutes?: 5 | 10 }) {
  const LIMIT = minutes * 60_000;
  const { d, data, today, saveResult } = useStore();
  const [start] = useState(Date.now());
  const now = useNow(1000);
  // zestaw losuję raz na wejście (wyniki zmieniają się w trakcie)
  const tasks = useMemo(
    () => pickQuickTasks(Object.values(d.available).flat().filter((t) => data.stan.enabled[t.subjectId] && !t.user), d.srsBefore, (s, tp) => d.mastery[s as keyof typeof d.mastery]?.[tp]?.value ?? null, today, minutes === 10 ? 6 : 3, Math.random),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const cards = useMemo(() => pickQuickCards(data.cards, today), []); // eslint-disable-line react-hooks/exhaustive-deps
  const bookQs = useMemo(() => (data.stan.enabled['pol-p'] ? pickBookQuestions(d.active.ticks, today, minutes === 10 ? 2 : 1) : []), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [bi, setBi] = useState(0);
  const [bookOk, setBookOk] = useState(0);
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [okCount, setOkCount] = useState(0);
  const [cardsDone, setCardsDone] = useState<number | null>(null);
  const left = Math.max(0, LIMIT - (now - start));
  const timeUp = left === 0;
  const phase: 'zadania' | 'lektury' | 'fiszki' | 'koniec' = timeUp ? 'koniec' : i < tasks.length ? 'zadania' : bi < bookQs.length ? 'lektury' : cards.length && cardsDone == null ? 'fiszki' : 'koniec';
  const t = tasks[i];

  const check = () => {
    if (!t?.answer || checked) return;
    const r = scoreClosed(t.answer, choice, t.maxPoints);
    setChecked(true);
    if (r.points === t.maxPoints) setOkCount((n) => n + 1);
    saveResult({ task: t.id, subj: t.subjectId, topics: t.topics, pts: r.points, max: t.maxPoints, sec: Math.round((Date.now() - start) / 1000 / Math.max(1, i + 1)), src: 'zadanie', choice }, { toast: false });
  };
  const next = () => {
    setChoice({});
    setChecked(false);
    setI((x) => x + 1);
  };
  const allChosen = t?.answer ? t.answer.items.every((x) => choice[x.id]) : false;
  const msg = t?.answer && checked ? checkMessage(t.answer, choice) : null;

  return (
    <div className="focus">
      <header className={`focus-head${left <= 60_000 ? ' warn' : ''}`}>
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={goBack}>
            <Icon name="zamknij" />
          </button>
          <span className="where">{minutes} minut</span>
          <span className="timer" role="timer" aria-label="Czas do końca">
            <Icon name="zegar" size={20} />
            {fmtClock(left)}
          </span>
        </div>
      </header>
      <div className="focus-body">
        <div className="page" style={{ maxWidth: 760 }}>
          {!tasks.length && !cards.length && !bookQs.length ? (
            <Empty text="Na razie nie ma krótkich zadań do szybkiej powtórki." action={{ label: 'Wróć', run: goBack }} />
          ) : phase === 'zadania' && t ? (
            <div className="stack">
              <div className="meta">
                <span className="small muted tnum">
                  Zadanie {i + 1} z {tasks.length}
                </span>
                <SubjectTag id={t.subjectId} />
                <span className="small muted">{t.label}</span>
                <FormulasButton subject={t.subjectId} />
              </div>
              <TaskSheet task={t} level={subjectDef(t.subjectId)!.level} />
              {t.answer ? <AnswerCard answer={t.answer} value={choice} onChange={(id, o) => !checked && setChoice((c) => ({ ...c, [id]: o }))} onAll={(v) => !checked && setChoice(v)} checked={checked} /> : null}
              {msg ? (
                <div className={`feedback ${msg.ok ? 'ok' : 'bad'} reveal`} aria-live="polite">
                  <Icon name={msg.ok ? 'ok' : 'zle'} />
                  <span>{msg.text}</span>
                </div>
              ) : null}
              {checked ? <WhyCorrect t={t} choice={choice} /> : null}
              {checked ? (
                <button type="button" className="btn btn-primary btn-block" onClick={next}>
                  Dalej
                </button>
              ) : (
                <button type="button" className="btn btn-primary btn-block" onClick={check} disabled={!allChosen}>
                  Sprawdź
                </button>
              )}
            </div>
          ) : phase === 'lektury' ? (
            <BookQuestion
              key={bi}
              q={bookQs[bi]}
              onDone={(ok) => {
                if (ok) setBookOk((n) => n + 1);
                setBi((x) => x + 1);
              }}
            />
          ) : phase === 'fiszki' ? (
            <CardReview cards={cards} onDone={setCardsDone} />
          ) : (
            <div className="stack">
              <h1>{timeUp ? 'Czas minął' : 'Gotowe'}</h1>
              <p className="big">
                {okCount} z {tasks.length}
              </p>
              <p className="muted">
                Dobrze rozwiązane: {zadan(okCount)}.{bookQs.length ? ` Pytania z lektur: ${bookOk} z ${bookQs.length}.` : ''} Powtórzone fiszki: {fiszek(cardsDone ?? 0)}. To liczy się do serii.
              </p>
              <div>
                <button type="button" className="btn btn-primary" onClick={goBack}>
                  Zakończ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
