// Pytanie A–D z lektury: wybór, od razu poprawna odpowiedź i wyjaśnienie z opracowania.

import { useState } from 'react';
import type { BookQuizItem } from '../store/books';
import { Icon } from '../ui/icons';

export function ChoiceQuiz({ item, nextLabel = 'Dalej', onNext, extra }: { item: BookQuizItem; nextLabel?: string; onNext: (ok: boolean) => void; extra?: React.ReactNode }) {
  const [pick, setPick] = useState<number | null>(null);
  const opts = item.options ?? [];
  const ok = pick === item.ok;
  return (
    <div className="stack-2">
      <p className="lk-quiz-q" style={{ margin: 0 }}>
        {item.q}
      </p>
      <div className="fq-opts">
        {opts.map((o, k) => {
          const st = pick == null ? '' : k === item.ok ? ' ok' : k === pick ? ' bad' : ' dim';
          return (
            <button key={k} type="button" className={`fq-opt${st}`} disabled={pick != null} onClick={() => setPick(k)}>
              <b className="fq-letter">{'ABCD'[k]}</b> {o}
            </button>
          );
        })}
      </div>
      {pick != null ? (
        <div className={`lk-quiz-answer ${ok ? 'ok' : 'bad'}`} aria-live="polite">
          <p>
            <span className="lk-quiz-mark">
              <Icon name={ok ? 'ok' : 'zle'} size={16} /> {ok ? 'Dobrze' : `Poprawnie: ${'ABCD'[item.ok ?? 0]}`}
            </span>{' '}
            {item.why ?? item.a}
          </p>
          {extra}
          <div className="lk-q-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onNext(ok)}>
              {nextLabel}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
