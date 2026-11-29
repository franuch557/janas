// Fiszki na słuchawkach: telefon czyta pytanie, daje kilka sekund na odpowiedź w myślach,
// czyta odpowiedź, a Ty stukasz w dowolną połowę ekranu: „Znam” albo „Nie znam”.
// Można też słuchać bez oceniania (np. w autobusie): karty idą jedna po drugiej.

import { useEffect, useRef, useState } from 'react';
import type { Flashcard } from '../model';
import { useStore } from '../store/AppStore';
import { gradeCard } from '../logic/flashcards';
import { say, ttsSupported } from '../ui/TtsPlayer';
import { Icon } from '../ui/icons';
import { Switch } from '../ui/common';

const plain = (s: string) => s.replace(/\*\*?|_|`/g, '').replace(/\s+/g, ' ').trim();
/** Bez wzorów (głos nie przeczyta LaTeX-a). */
export const speakable = (c: Flashcard) => !/[$\\]/.test(`${c.front}${c.back}`) && c.front.trim().length > 0;
const frontLang = (c: Flashcard): 'pl' | 'en' => (c.subj === 'ang-p' ? 'en' : 'pl');

export function ListenReview({ cards, onClose }: { cards: Flashcard[]; onClose: (n: number) => void }) {
  const { updateData, today } = useStore();
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'pytanie' | 'mysl' | 'odpowiedz' | 'ocena'>('pytanie');
  const [pause, setPause] = useState(5);
  const [rate, setRate] = useState(false);
  const [graded, setGraded] = useState(0);
  const [paused, setPaused] = useState(false);
  const stop = useRef<() => void>(() => {});
  const c = cards[i];

  useEffect(() => {
    if (!c || paused) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const run = async () => {
      setPhase('pytanie');
      const q = say(plain(c.front), frontLang(c));
      stop.current = q.stop;
      await q.done;
      if (!alive) return;
      setPhase('mysl');
      await new Promise<void>((r) => (timer = setTimeout(r, pause * 1000)));
      if (!alive) return;
      setPhase('odpowiedz');
      // odpowiedź (tył karty) czytam po polsku
      const a = say(plain(c.back), 'pl');
      stop.current = a.stop;
      await a.done;
      if (!alive) return;
      if (rate) setPhase('ocena');
      else timer = setTimeout(() => alive && setI((x) => x + 1), 1200);
    };
    void run();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
      stop.current();
    };
  }, [i, paused, c, pause, rate]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const grade = (know: boolean) => {
    if (!c) return;
    const upd = gradeCard(c, know ? 'good' : 'again', today, Date.now());
    updateData((d) => ({ ...d, cards: d.cards.map((x) => (x.id === c.id ? upd : x)) }));
    setGraded((n) => n + 1);
    setI((x) => x + 1);
  };

  if (!ttsSupported())
    return (
      <div className="focus">
        <div className="focus-body">
          <p>Ta przeglądarka nie czyta tekstu na głos.</p>
          <button type="button" className="btn btn-primary" onClick={() => onClose(0)}>
            Wróć
          </button>
        </div>
      </div>
    );

  return (
    <div className="focus listen">
      <header className="focus-head">
        <div className="bar">
          <button type="button" className="btn btn-icon" aria-label="Zakończ" title="Zakończ" onClick={() => onClose(graded)}>
            <Icon name="zamknij" />
          </button>
          <span className="where tnum">{c ? `Na słuchawkach ${i + 1} z ${cards.length}` : 'Na słuchawkach'}</span>
          {c ? (
            <button type="button" className="btn btn-icon" aria-label={paused ? 'Wznów' : 'Pauza'} onClick={() => setPaused((p) => !p)}>
              <Icon name={paused ? 'graj' : 'pauza'} />
            </button>
          ) : null}
        </div>
        <div className="focus-progress" aria-hidden="true">
          <i style={{ width: `${Math.round((i / Math.max(1, cards.length)) * 100)}%` }} />
        </div>
      </header>
      <div className="focus-body">
        {c ? (
          <div className="page stack listen-page" style={{ maxWidth: 640, margin: 0 }}>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              <label className="switch-row small" style={{ gap: 8 }}>
                <span>Oceniaj po każdej karcie</span>
                <Switch checked={rate} onChange={setRate} label="Oceniaj po każdej karcie" />
              </label>
              <label className="small row" style={{ gap: 6 }}>
                Czas na myślenie
                <select className="input" style={{ width: 'auto', minHeight: 36 }} value={pause} onChange={(e) => setPause(Number(e.target.value))}>
                  {[3, 5, 8].map((s) => (
                    <option key={s} value={s}>
                      {s} s
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <section className="card listen-card" aria-live="polite">
              <span className="eyebrow">{phase === 'pytanie' ? 'Słuchaj pytania' : phase === 'mysl' ? 'Odpowiedz w myślach…' : phase === 'odpowiedz' ? 'Odpowiedź' : 'Znasz?'}</span>
              <p className="listen-front">{plain(c.front)}</p>
              {phase === 'odpowiedz' || phase === 'ocena' ? <p className="listen-back">{plain(c.back)}</p> : null}
              <span className="small muted">{c.deckName}</span>
            </section>
            {phase === 'ocena' ? (
              <div className="listen-grade">
                <button type="button" className="listen-no" onClick={() => grade(false)}>
                  <Icon name="zle" /> Nie znam
                </button>
                <button type="button" className="listen-yes" onClick={() => grade(true)}>
                  <Icon name="ok" /> Znam
                </button>
              </div>
            ) : (
              <p className="small muted">{rate ? 'Po odpowiedzi stuknij lewą albo prawą połowę ekranu.' : 'Słuchasz bez oceniania: karty nie zmieniają terminu powtórki.'}</p>
            )}
          </div>
        ) : (
          <div className="page stack" style={{ maxWidth: 640, margin: 0 }}>
            <h1>Koniec</h1>
            <p>
              Przesłuchane: {cards.length}. {graded ? `Ocenione: ${graded}.` : ''}
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={() => onClose(graded)}>
                Zakończ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
