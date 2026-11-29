import { describe, expect, it } from 'vitest';
import { fromDocs, mergeData, toDocs } from '../src/store/merge';
import { EMPTY_AI, parseLocal } from '../src/store/local';
import { defaultStan, type LocalData, type UserNote } from '../src/model';
import { newSession, parseSession } from '../src/logic/session';
import transcripts from '../data/transkrypcje.json';
import list from '../data/transkrypcje-lista.json';
import { VOCAB } from '../src/data/slownictwo';

const today = '2026-11-29';
const base = (notes: Record<string, UserNote> = {}): LocalData => ({ stan: defaultStan(today), events: [], sessions: {}, essays: [], ...EMPTY_AI(), notes });
const note = (key: string, text: string, at: number, bookmark = false): UserNote => ({ key, title: key, text, bookmark, at });

describe('notatki i zakładki', () => {
  it('trafiają do dokumentu „notatki” i wracają z niego', () => {
    const d = base({ 'zadanie:x': note('zadanie:x', 'pułapka w 1.3', 1, true) });
    const docs = toDocs(d, today);
    expect(docs.notatki).toBeTruthy();
    expect(fromDocs(docs, today).notes?.['zadanie:x']?.text).toBe('pułapka w 1.3');
  });
  it('przy scalaniu wygrywa nowsza wersja (także usunięcie)', () => {
    const local = base({ 'lektura:wesele': note('lektura:wesele', 'stara', 1) });
    const merged = mergeData(local, { notes: { 'lektura:wesele': note('lektura:wesele', '', 5) } });
    expect(merged.notes['lektura:wesele'].text).toBe('');
    expect(merged.notes['lektura:wesele'].at).toBe(5);
  });
  it('stary zapis bez notatek wczytuje się z pustą mapą', () => {
    const raw = JSON.stringify({ ...base(), notes: undefined });
    expect(parseLocal(raw, today).notes).toEqual({});
  });
});

describe('arkusz jak na maturze', () => {
  it('flaga strict przetrwa zapis i odczyt sesji', () => {
    const s = newSession({ id: 's1', mode: 'arkusz', subjectId: 'ang-p', examId: 'e', partId: null, taskIds: [], limitMs: 60_000, planDate: null, now: 1, strict: true });
    expect(parseSession(JSON.parse(JSON.stringify(s)))?.strict).toBe(true);
    const n = newSession({ id: 's2', mode: 'arkusz', subjectId: 'ang-p', examId: 'e', partId: null, taskIds: [], limitMs: null, planDate: null, now: 1 });
    expect(parseSession(n)?.strict).toBeUndefined();
  });
});

describe('transkrypcje słuchania', () => {
  const t = transcripts as Record<string, Record<string, { who: string; text: string }[]>>;
  it('każdy arkusz ma trzy zadania z tekstem po angielsku', () => {
    for (const [id, tasks] of Object.entries(t)) {
      expect(Object.keys(tasks).sort(), id).toEqual(['1', '2', '3']);
      for (const [nr, lines] of Object.entries(tasks)) {
        const words = lines.map((l) => l.text).join(' ').split(/\s+/).length;
        expect(words, `${id} zad. ${nr}`).toBeGreaterThan(150);
        expect(lines.some((l) => /arkusze\.pl|TRANSKRYPCJA|Na podstawie/i.test(l.text)), `${id} zad. ${nr}`).toBe(false);
      }
    }
  });
  it('lista do głównego skryptu zgadza się z transkrypcjami', () => {
    expect((list as string[]).length).toBe(Object.values(t).reduce((a, x) => a + Object.keys(x).length, 0));
  });
});

describe('talie słownictwa', () => {
  it('14 działów, bez powtórzeń słów w dziale', () => {
    expect(VOCAB).toHaveLength(14);
    for (const v of VOCAB) {
      expect(new Set(v.words.map((w) => w[0])).size, v.id).toBe(v.words.length);
      for (const w of v.words) expect(w.every((x) => x.trim().length > 0), `${v.id}: ${w[0]}`).toBe(true);
    }
  });
});
