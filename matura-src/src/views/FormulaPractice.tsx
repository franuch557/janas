// Ćwiczenie z kartą wzorów: 10 krótkich sytuacji z zadań i wybór właściwego wzoru.
// Po odpowiedzi: dlaczego ten wzór i w którym dziale karty CKE go szukać.

import { useMemo, useState } from 'react';
import { FORMULA_QS, type FormulaQ } from '../data/wzoryCwiczenie';
import { useStore } from '../store/AppStore';
import { FormulasButton } from '../ui/Formulas';
import { MathText } from '../ui/MathText';
import { Icon } from '../ui/icons';
import { goBack } from '../ui/router';

const N = 10;
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function draw(withR: boolean): { q: FormulaQ; order: number[] }[] {
  const pool = FORMULA_QS.filter((q) => withR || q.level === 'p');
  return shuffle(pool)
    .slice(0, N)
    .map((q) => ({ q, order: shuffle(q.options.map((_, i) => i)) }));
}

export function FormulaPractice() {
  const { data } = useStore();
  const withR = data.stan.enabled['mat-r'];
  const [set, setSet] = useState(() => draw(withR));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [good, setGood] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const cur = set[i];
  const sections = useMemo(() => [...new Set(missed)], [missed]);
  const restart = () => {
    setSet(draw(withR));
    setI(0);
    setPick(null);
    setGood(0);
    setMissed([]);
  };
  return (
    <div className="focus">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zamknij" title="Zamknij" onClick={goBack}>
            <Icon name="zamknij" />
          </button>
          <span className="where tnum">{cur ? `Który wzór? ${i + 1} z ${set.length}` : 'Który wzór?'}</span>
          <FormulasButton subject="mat-p" />
        </div>
        <div className="focus-progress" aria-hidden="true">
          <i style={{ width: `${Math.round(((i + (pick != null ? 1 : 0)) / set.length) * 100)}%` }} />
        </div>
      </header>
      <div className="focus-body">
        <div className="page" style={{ maxWidth: 720, margin: 0 }}>
          {cur ? (
            <div className="stack">
              <span className="eyebrow">Dział na karcie: {pick != null ? cur.q.section : '?'}</span>
              <section className="card">
                <MathText text={cur.q.prompt} />
              </section>
              <p className="small muted" style={{ margin: 0 }}>
                Którego wzoru użyjesz?
              </p>
              <div className="fq-opts">
                {cur.order.map((k) => {
                  const st = pick == null ? '' : k === cur.q.ok ? ' ok' : k === pick ? ' bad' : ' dim';
                  return (
                    <button
                      key={k}
                      type="button"
                      className={`fq-opt${st}`}
                      disabled={pick != null}
                      onClick={() => {
                        setPick(k);
                        if (k === cur.q.ok) setGood((g) => g + 1);
                        else setMissed((m) => [...m, cur.q.section]);
                      }}
                    >
                      <MathText text={cur.q.options[k]} />
                    </button>
                  );
                })}
              </div>
              {pick != null ? (
                <>
                  <div className={`feedback ${pick === cur.q.ok ? 'ok' : 'bad'} reveal`} aria-live="polite">
                    <Icon name={pick === cur.q.ok ? 'ok' : 'zle'} />
                    <span>
                      <MathText text={cur.q.why} />
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => {
                      setPick(null);
                      setI((x) => x + 1);
                    }}
                  >
                    Dalej
                  </button>
                </>
              ) : null}
            </div>
          ) : (
            <div className="stack">
              <section className="card res-hero stack-2">
                <span className="eyebrow">Karta wzorów</span>
                <b className="tnum" style={{ fontSize: '2.5rem', lineHeight: 1 }}>
                  {good} z {set.length}
                </b>
                <span className="muted">dobrze dobranych wzorów</span>
              </section>
              {sections.length ? (
                <section className="card stack-2">
                  <h2>Przejrzyj na karcie CKE</h2>
                  <p className="small muted" style={{ margin: 0 }}>
                    Otwórz kartę wzorów i znajdź te działy, żeby na maturze trafić w nie od razu:
                  </p>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                    {sections.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-phone-block" onClick={restart}>
                  Jeszcze raz
                </button>
                <button type="button" className="btn btn-secondary btn-phone-block" onClick={goBack}>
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
