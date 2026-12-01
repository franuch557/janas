// Quiz do lektury z faktów w opracowaniu (bez zgadywania słów kluczowych): pytania A–D.
// Poprawna odpowiedź pochodzi z opracowania tej lektury, błędne – z innych postaci, wydarzeń
// tej samej lektury albo z innych lektur. Kolejność stała dla danej lektury (ziarno z id).
// Rodzaje: kto to jest (opis postaci), kim jest postać, kolejność wydarzeń, co było dalej,
// motyw, epoka, gatunek.

export interface QuizItem {
  q: string;
  /** poprawna odpowiedź (tekst) */
  a: string;
  options: string[];
  ok: number;
  why: string;
}

type Block = { typ: string; etykieta?: string; tekst?: string; nr?: number; punkty?: string[] };
type Section = { tytul: string; bloki: Block[] };
export type QuizBook = { id: string; sekcje: Section[] };
export type QuizEntry = { id: string; tytul: string; epoka: string; gatunek: string; autor?: string };

function rng(seed: string) {
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  s ||= 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const plain = (s: string) => s.replace(/\*\*?/g, '').replace(/\s+/g, ' ').trim();
/** Tekst punktu: opis albo lista podpunktów. */
const body = (b: Block) => plain(b.tekst || (b.punkty ?? []).join(' '));
const firstSentence = (s: string) => {
  const p = plain(s);
  const m = /^(.{12,160}?[.!?])(\s|$)/.exec(p);
  const one = m ? m[1] : p.slice(0, 140);
  // za krótkie („Kupiec, ok. 45 lat.”): dwa zdania
  if (one.length < 40) {
    const two = /^(.{12,220}?[.!?])\s+(.{6,160}?[.!?])(\s|$)/.exec(p);
    if (two) return `${two[1]} ${two[2]}`;
  }
  return one;
};
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');

function section(b: QuizBook, re: RegExp): Block[] {
  return b.sekcje.filter((s) => re.test(s.tytul)).flatMap((s) => s.bloki);
}

/** Opis postaci bez jej imienia i nazwiska (żeby pytanie „kto to?” nie zdradzało odpowiedzi). */
function maskName(desc: string, name: string): string {
  let out = plain(desc);
  for (const w of name.split(/[\s,()–-]+/).filter((x) => x.length >= 3)) {
    const stem = w.slice(0, Math.max(3, w.length - 2));
    out = out.replace(new RegExp(`${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\p{L}*`, 'giu'), '…');
  }
  return out;
}

function mk(r: () => number, q: string, correct: string, wrong: string[], why: string): QuizItem | null {
  const uniq = [...new Set(wrong.filter((w) => w && norm(w) !== norm(correct)))];
  if (uniq.length < 3) return null;
  const pickWrong = [...uniq].sort(() => r() - 0.5).slice(0, 3);
  const options = [correct, ...pickWrong].sort(() => r() - 0.5);
  return { q, a: correct, options, ok: options.indexOf(correct), why };
}

export function generateQuiz(entry: QuizEntry, book: QuizBook, all: { entry: QuizEntry; book: QuizBook | null }[]): QuizItem[] {
  const r = rng(entry.id);
  // „Wybrane wiersze”, „Pieśni (wybrane)”: tytuł z autorem, inaczej pytanie jest niejasne
  const generic = /wybran|^wiersze|^pieśni|^satyry/i.test(entry.tytul);
  entry = generic && entry.autor ? { ...entry, tytul: `${entry.tytul} (${entry.autor.replace(/\s*\(.*\)$/, '')})` } : entry;
  const out: QuizItem[] = [];
  const push = (x: QuizItem | null) => x && out.push(x);

  // postacie
  // bez wpisów zbiorczych („Suzin i profesor Geist”)
  const chars = section(book, /^bohaterowie|postaci/i).filter((b) => b.typ === 'punkt' && b.etykieta && b.tekst && plain(b.tekst).length > 20 && !/\si\s|,/.test(b.etykieta));
  // opis zawierający nazwę innej postaci z listy byłby mylący („Poeta z miasta” przy Panu Młodym)
  const mentionsOther = (desc: string, self: string) => chars.some((x) => x.etykieta !== self && norm(desc).includes(norm(x.etykieta!)));
  if (chars.length >= 4) {
    const order = [...chars].sort(() => r() - 0.5);
    for (const c of order.slice(0, 4)) {
      const masked = maskName(c.tekst!, c.etykieta!);
      if ((masked.match(/…/g) ?? []).length > 4 || mentionsOther(firstSentence(masked), c.etykieta!)) continue;
      push(mk(r, `Kto to jest? „${firstSentence(masked)}”`, c.etykieta!, chars.map((x) => x.etykieta!), `${c.etykieta}: ${plain(c.tekst!)}`));
    }
    for (const c of order.slice(4, 6)) {
      push(mk(r, `Kim jest ${c.etykieta}?`, firstSentence(c.tekst!), chars.filter((x) => x !== c).map((x) => firstSentence(x.tekst!)), plain(c.tekst!)));
    }
  }

  // wydarzenia
  const ev = section(book, /plan wydarze/i).filter((b) => b.typ === 'punkt' && b.tekst).map((b) => plain(b.tekst!));
  if (ev.length >= 6) {
    const idx = [...ev.keys()].sort(() => r() - 0.5).slice(0, 4).sort((a, b) => a - b);
    push(mk(r, 'Które z tych wydarzeń następuje najwcześniej?', ev[idx[0]], idx.slice(1).map((i) => ev[i]), `Kolejność w utworze: ${idx.map((i) => `${i + 1}. ${ev[i]}`).join(' → ')}`));
    const i = Math.floor(r() * (ev.length - 2));
    const far = ev.filter((_, k) => Math.abs(k - (i + 1)) >= 2 && k !== i);
    push(mk(r, `Co dzieje się zaraz po tym: „${ev[i]}”?`, ev[i + 1], far, `Wydarzenie ${i + 1}: ${ev[i]} → wydarzenie ${i + 2}: ${ev[i + 1]}`));
  }

  // motywy
  const motifLabels = (b: QuizBook) => section(b, /motyw/i).filter((x) => x.typ === 'punkt' && x.etykieta).map((x) => plain(x.etykieta!));
  const mine = section(book, /motyw/i).filter((x) => x.typ === 'punkt' && x.etykieta && body(x));
  const mineNorm = new Set(motifLabels(book).map(norm));
  // błędne odpowiedzi: motywy charakterystyczne dla innych lektur (występujące najwyżej w 2 lekturach),
  // które nie pasują do żadnego motywu tej lektury (np. „Władza” w „Lalce” byłaby sporna)
  const allLabels = all.filter((x) => x.book).flatMap((x) => [...new Set(motifLabels(x.book!).map(norm))]);
  const freq = new Map<string, number>();
  for (const l of allLabels) freq.set(l, (freq.get(l) ?? 0) + 1);
  const myText = norm(section(book, /motyw|problematyk|w skrócie/i).map((x) => `${x.etykieta ?? ''} ${x.tekst ?? ''}`).join(' '));
  const others = all
    .filter((x) => x.entry.id !== entry.id && x.book)
    .flatMap((x) => motifLabels(x.book!))
    .filter((l) => !mineNorm.has(norm(l)) && l.length < 40 && (freq.get(norm(l)) ?? 0) <= 2 && !norm(l).split(/\s+/).some((w) => w.length >= 5 && myText.includes(w.slice(0, 5))));
  for (const m of [...mine].sort(() => r() - 0.5).slice(0, 2)) {
    push(mk(r, `Który motyw jest ważny w utworze „${entry.tytul}”?`, plain(m.etykieta!), others, `${plain(m.etykieta!)}: ${body(m)}`));
  }

  // utwory w zbiorze (wiersze, pieśni): który to utwór
  const poems = section(book, /omówienie (utworów|wierszy)|^treny/i).filter((b) => b.typ === 'punkt' && b.etykieta && body(b).length > 40);
  if (poems.length >= 4) {
    for (const p of [...poems].sort(() => r() - 0.5).slice(0, 4)) {
      const title = plain(p.etykieta!).replace(/\s*\(.*\)$/, '');
      const desc = maskName(firstSentence(body(p)), title.replace(/[„”"]/g, ''));
      push(mk(r, `Który utwór: „${desc}”?`, title, poems.map((x) => plain(x.etykieta!).replace(/\s*\(.*\)$/, '')), `${plain(p.etykieta!)}: ${body(p)}`));
    }
  }

  // problematyka: który problem porusza utwór (błędne odpowiedzi z problematyki innych lektur)
  const probs = section(book, /^problematyka/i).filter((b) => b.typ === 'punkt' && b.etykieta && plain(b.etykieta).length < 40);
  if (probs.length) {
    const mineP = new Set(probs.map((x) => norm(plain(x.etykieta!))));
    const otherP = all
      .filter((x) => x.entry.id !== entry.id && x.book)
      .flatMap((x) => section(x.book!, /^problematyka/i).filter((b) => b.typ === 'punkt' && b.etykieta).map((b) => plain(b.etykieta!)))
      .filter((l) => l.length < 40 && !mineP.has(norm(l)) && !norm(l).split(/\s+/).some((w) => w.length >= 5 && myText.includes(w.slice(0, 5))));
    const p = probs[Math.floor(r() * probs.length)];
    push(mk(r, `Jaki problem porusza „${entry.tytul}”?`, plain(p.etykieta!), otherP, `${plain(p.etykieta!)}: ${body(p)}`));
  }

  // autor
  if (!generic && entry.autor && entry.autor.length < 60 && !/różni|nieznany/i.test(entry.autor)) {
    const short = (a: string) => a.replace(/\s*\(.*\)$/, '').trim();
    push(mk(r, `Kto jest autorem utworu „${entry.tytul}”?`, short(entry.autor), all.map((x) => short(x.entry.autor ?? '')).filter((a) => a && !/różni|nieznany/i.test(a)), `Autor: ${entry.autor}.`));
  }

  // epoka i gatunek
  const epoch = entry.epoka.replace(/\s*\(.*\)$/, '');
  const epochs = [...new Set(all.map((x) => x.entry.epoka.replace(/\s*\(.*\)$/, '')))];
  push(mk(r, `Z jakiej epoki pochodzi „${entry.tytul}”?`, epoch, epochs, `${entry.tytul}: ${entry.epoka}.`));
  const genre = (g: string) => g.split(/[;(]/)[0].trim();
  if (entry.gatunek && genre(entry.gatunek).length < 50) {
    const g = genre(entry.gatunek);
    push(mk(r, `Jaki to gatunek: „${entry.tytul}”?`, g, all.map((x) => genre(x.entry.gatunek)).filter((x) => x && x.length < 50 && !norm(x).includes(norm(g)) && !norm(g).includes(norm(x))), `Gatunek: ${entry.gatunek}.`));
  }
  return out;
}
