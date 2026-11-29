// Słuchanie bez MP3: arkusze z czerwca i sierpnia CKE publikuje tylko z transkrypcją,
// więc nagranie czyta angielski głos syntezy mowy (na iPhonie działa bez internetu).
// Po rozwiązaniu zadania można też przeczytać transkrypcję (także dla arkuszy z MP3).

import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

export type Line = { who: string; text: string };
type Trans = Record<string, Record<string, Line[]>>;

let cache: Promise<Trans> | null = null;
export function loadTranscripts(): Promise<Trans> {
  cache ??= import('../../data/transkrypcje.json').then((m) => m.default as unknown as Trans).catch(() => {
    cache = null;
    return {};
  });
  return cache;
}

export function useTranscript(examId: string | undefined, nr: string | number | undefined): Line[] | null | undefined {
  const [lines, setLines] = useState<Line[] | null | undefined>(undefined);
  useEffect(() => {
    if (!examId || nr == null) return setLines(null);
    let alive = true;
    void loadTranscripts().then((t) => alive && setLines(t[examId]?.[String(nr)] ?? null));
    return () => {
      alive = false;
    };
  }, [examId, nr]);
  return lines;
}

export const ttsSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

// typowe żeńskie głosy angielskie w iOS, macOS, Androidzie i Windows
const FEMALE = /samantha|karen|kate|serena|martha|moira|tessa|fiona|victoria|allison|ava|susan|zira|hazel|libby|sonia|female|woman|google uk english female|google us english/i;
const MALE = /daniel|arthur|oliver|alex|aaron|tom|rishi|gordon|lee|george|ryan|male|man|google uk english male|david|mark/i;
// efektowe głosy macOS (śpiew, robot) nie nadają się do słuchania
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|fred|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed/i;
const WOMEN = /^(woman|girl|mum|mother|she|presenter 2|w|f)$/i;

function voices(): SpeechSynthesisVoice[] {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en') && !NOVELTY.test(v.name));
  // brytyjskie najpierw (matura ma głównie brytyjskie nagrania), lokalne przed sieciowymi
  return all.sort((a, b) => Number(b.lang.toLowerCase() === 'en-gb') - Number(a.lang.toLowerCase() === 'en-gb') || Number(b.localService) - Number(a.localService));
}

function pickVoices(): { f: SpeechSynthesisVoice | null; m: SpeechSynthesisVoice | null } {
  const vs = voices();
  const f = vs.find((v) => FEMALE.test(v.name) && !MALE.test(v.name)) ?? vs[0] ?? null;
  const m = vs.find((v) => MALE.test(v.name) && v !== f) ?? vs.find((v) => v !== f) ?? f;
  return { f, m };
}

/** Kolejne wypowiedzi z głosem zależnym od osoby; zwraca funkcję zatrzymania. */
function speak(lines: Line[], rate: number, onLine: (i: number) => void, onEnd: () => void): () => void {
  const synth = window.speechSynthesis;
  synth.cancel();
  const { f, m } = pickVoices();
  const who = new Map<string, SpeechSynthesisVoice | null>();
  let stopped = false;
  let i = 0;
  const next = () => {
    if (stopped) return;
    if (i >= lines.length) return onEnd();
    const l = lines[i];
    onLine(i);
    const text = l.text || `${l.who}.`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = rate;
    if (l.who && l.text) {
      if (!who.has(l.who)) who.set(l.who, WOMEN.test(l.who) ? f : /^(man|boy|dad|father|he|m)$/i.test(l.who) ? m : who.size % 2 ? f : m);
      u.voice = who.get(l.who) ?? null;
    } else u.voice = m ?? f;
    u.onend = () => {
      i++;
      // krótka przerwa między osobami jak w nagraniu
      setTimeout(next, l.text ? 350 : 700);
    };
    u.onerror = () => {
      i++;
      setTimeout(next, 100);
    };
    synth.speak(u);
  };
  next();
  return () => {
    stopped = true;
    synth.cancel();
  };
}

export function TtsPlayer({ lines, label, exam, maxPlays = 2, plays: playsIn, onPlayCounted }: { lines: Line[]; label: string; exam: boolean; maxPlays?: number; plays?: number; onPlayCounted?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [playsOwn, setPlays] = useState(0);
  const plays = playsIn ?? playsOwn;
  const [line, setLine] = useState(0);
  const [rate, setRate] = useState(0.95);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => {
    // Chrome i Safari wczytują listę głosów po chwili
    window.speechSynthesis?.getVoices();
    return () => stop.current?.();
  }, []);
  if (!ttsSupported()) return <p className="small muted">Ta przeglądarka nie czyta tekstu na głos. Transkrypcja będzie po rozwiązaniu zadania.</p>;
  const used = exam && plays >= maxPlays;
  const play = () => {
    setPlaying(true);
    setPlays((p) => p + 1);
    onPlayCounted?.();
    stop.current = speak(
      lines,
      rate,
      setLine,
      () => {
        setPlaying(false);
        setLine(0);
      },
    );
  };
  const halt = () => {
    stop.current?.();
    setPlaying(false);
    setLine(0);
  };
  const pctDone = playing ? Math.round((line / Math.max(1, lines.length)) * 100) : 0;
  const playLabel = playing ? 'Zatrzymaj' : 'Odtwórz nagranie';
  return (
    <div className={`player tts${exam ? ' exam' : ''}`} aria-label={label}>
      <button type="button" className="play" onClick={playing ? halt : play} disabled={(used && !playing) || (exam && playing)} aria-label={playLabel} title={playLabel}>
        <Icon name={playing ? 'pauza' : 'graj'} />
      </button>
      <div className="row-between">
        <span className="small" style={{ fontWeight: 600 }}>
          {label}
        </span>
        {playing ? <span className="small tnum muted">{`${line + 1} / ${lines.length}`}</span> : null}
      </div>
      <div className="lk2-bar" aria-hidden="true">
        <i style={{ width: `${pctDone}%`, background: 'var(--atrament)' }} />
      </div>
      <div className="controls">
        {!exam ? (
          <button type="button" className="btn btn-secondary btn-sm" disabled={playing} onClick={() => setRate((r) => (r === 0.95 ? 0.8 : 0.95))} aria-label={`Tempo ${rate === 0.95 ? 'normalne' : 'wolniejsze'}, zmień`}>
            {rate === 0.95 ? '1×' : '0,8×'}
          </button>
        ) : null}
        <span className="small muted">
          {exam ? `odtworzono ${Math.min(plays, maxPlays)} z ${maxPlays}. ` : plays ? `odtworzono ${plays}. ` : ''}Głos komputera czyta transkrypcję CKE.
        </span>
      </div>
    </div>
  );
}

export function Transcript({ lines }: { lines: Line[] }) {
  return (
    <details className="card transcript">
      <summary>
        <b>Transkrypcja nagrania</b> <span className="small muted">(CKE)</span>
      </summary>
      <div className="stack-2" lang="en" style={{ paddingTop: 8 }}>
        {lines.map((l, i) =>
          l.text ? (
            <p key={i} style={{ margin: 0 }}>
              {l.who ? <b>{l.who}: </b> : null}
              {l.text}
            </p>
          ) : (
            <h4 key={i} style={{ margin: '8px 0 0' }}>
              {l.who}
            </h4>
          ),
        )}
      </div>
    </details>
  );
}

/** Jedno zdanie na głos (pl albo en); kończy się, gdy głos skończy albo po przerwaniu. */
export function say(text: string, lang: 'pl' | 'en', rate = 0.95): { done: Promise<void>; stop: () => void } {
  const synth = window.speechSynthesis;
  let stopFn = () => synth.cancel();
  const done = new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-GB' : 'pl-PL';
    u.rate = rate;
    const vs = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang) && !NOVELTY.test(v.name));
    u.voice = (lang === 'en' ? pickVoices().f : vs.find((v) => v.localService) ?? vs[0]) ?? null;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    stopFn = () => {
      synth.cancel();
      resolve();
    };
    synth.speak(u);
  });
  return { done, stop: () => stopFn() };
}
