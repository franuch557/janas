// Transkrypcje nagrań z angielskiego (PDF CKE w cke-pdf/) → data/transkrypcje.json.
// Wynik: { "<id arkusza>": { "<nr zadania>": [{ who, text }] } }, gdzie who to osoba mówiąca
// ("Man", "Woman", "Presenter"…) albo nagłówek części ("One", "Text 1") z pustym tekstem.
// Aplikacja pokazuje transkrypcję po rozwiązaniu, a gdy arkusz nie ma MP3 (czerwiec, sierpień),
// odczytuje ją angielskim głosem syntezy mowy.
//
// Użycie: node scripts/transkrypcje.mjs
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../cke-pdf/', import.meta.url));
const out = fileURLToPath(new URL('../data/transkrypcje.json', import.meta.url));

async function text(file) {
  const doc = await getDocument({ data: new Uint8Array(readFileSync(dir + file)), verbosity: 0 }).promise;
  const lines = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await (await doc.getPage(i)).getTextContent();
    let cur = '';
    let lastY = null;
    for (const it of c.items) {
      const y = it.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(cur);
        cur = '';
      }
      cur += it.str;
      lastY = y;
    }
    lines.push(cur);
  }
  return lines.map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const NOISE = [/arkusze\.pl/i, /^Tekst własny/i, /^Opracowano na podstawie/i, /^Więcej arkuszy/i, /^Egzamin maturalny/i, /^(styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień) \d{4}$/i, /^TRANSKRYPCJA/i, /^Na podstawie:/i, /^Strona \d+/i, /^\d+$/, /^Materiał/i];
const PART = /^(One|Two|Three|Four|Five|Six|(?:Text|Tekst|Extract) (?:\d|one|two|three|four|five|six))\.?$/i;
const SPEAKER = /^([A-Z][A-Za-z]{1,14}(?: [A-Z][a-z]+)?|[A-Z]{1,2})\s?:\s*(.*)$/;

function parse(lines) {
  const tasks = {};
  let nr = null;
  let cur = null;
  for (const l of lines) {
    if (NOISE.some((r) => r.test(l))) continue;
    const z = /^Zadanie (\d+)\.?$/.exec(l);
    if (z) {
      nr = z[1];
      tasks[nr] = [];
      cur = null;
      continue;
    }
    if (!nr) continue;
    if (PART.test(l)) {
      tasks[nr].push({ who: l, text: '' });
      cur = null;
      continue;
    }
    // „Man How would…” (brak dwukropka w PDF) też jest nową wypowiedzią
    const s = SPEAKER.exec(l) ?? /^(Man|Woman|Boy|Girl|Presenter|Interviewer)\s+(.*)$/.exec(l);
    if (s && s[1].length < 16 && !/^(I|A|So|But|And|Well|Yes|No|Oh)$/.test(s[1])) {
      cur = { who: s[1], text: s[2] };
      tasks[nr].push(cur);
      continue;
    }
    if (!cur) {
      cur = { who: '', text: l };
      tasks[nr].push(cur);
    } else cur.text = cur.text.endsWith('-') ? cur.text + l : `${cur.text} ${l}`;
  }
  for (const k of Object.keys(tasks)) tasks[k] = tasks[k].map((x) => ({ who: x.who, text: x.text.trim() })).filter((x) => x.who || x.text);
  return tasks;
}

const res = {};
for (const f of readdirSync(dir).filter((x) => /^MJAP.*-transkrypcja\.pdf$/.test(x)).sort()) {
  const code = /(\d{4})(?:_[^-]*-[^-]*-\d+-\d{4})?-transkrypcja\.pdf$/.exec(f)?.[1] ?? /-(\d{4})-transkrypcja/.exec(f)?.[1];
  if (!code) continue;
  const id = `MJAP-P0-100-${code}`;
  res[id] = parse(await text(f));
  console.log(id, Object.entries(res[id]).map(([k, v]) => `${k}:${v.length}`).join(' '));
}
writeFileSync(out, JSON.stringify(res, null, 1));
// mała lista do głównego skryptu: które zadania mają transkrypcję (zadanie bez MP3 nie wypada z arkusza)
const list = Object.entries(res).flatMap(([id, t]) => Object.keys(t).filter((k) => t[k].length).map((k) => `${id}:${k}`));
writeFileSync(fileURLToPath(new URL('../data/transkrypcje-lista.json', import.meta.url)), JSON.stringify(list));
