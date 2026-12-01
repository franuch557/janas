// Przypisanie umiejętności (src/data/skills.ts) do zadań CKE z matematyki.
//
// Dla każdego działu zadania szukam umiejętności, których wzorce pasują do tekstu zadania
// (treść, zasady oceniania, wyjaśnienie). Wzorzec rzadki w dziale waży więcej niż częsty
// (jak IDF), więc „styczna” wygrywa z „równanie”. Z działu biorę najlepszą umiejętność
// i drugą, jeśli ma co najmniej 60% jej wyniku. Bez trafienia: umiejętność domyślna działu
// (pierwsza z listy dla poziomu) z oznaczeniem „zgadnięte” do przejrzenia.
// Ręczne poprawki z data/umiejetnosci-recznie.json mają pierwszeństwo.
//
// Użycie: node scripts/umiejetnosci.mjs [--raport]

import fs from 'node:fs';
import { MATH_SKILLS, skillsOfTopic } from '../src/data/skills.ts';

const read = (p, d) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : d);
let exams = read('data/exams.json');
exams = Array.isArray(exams) ? exams : exams.exams ?? Object.values(exams);
const keys = read('data/klucze.json', {});
const explain = { ...read('src/data/wyjasnienia-zamkniete.json', {}), ...read('src/data/rozwiazania-matematyka.json', {}) };
const manual = read('data/umiejetnosci-recznie.json', {});

const norm = (s) => String(s ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
const flat = (v) => (v == null ? '' : typeof v === 'string' ? v : Array.isArray(v) ? v.map(flat).join(' ') : typeof v === 'object' ? Object.values(v).map(flat).join(' ') : String(v));

const tasks = [];
for (const ex of exams) {
  if (ex.family !== 'matematyka') continue;
  for (const t of ex.tasks) {
    const id = `${ex.id}-n${t.nr}`;
    const text = norm([t.summary, flat(keys[ex.id]?.[t.nr]), flat(explain[id])].join(' '));
    tasks.push({ exam: ex.id, nr: String(t.nr), level: ex.level, topics: t.topics ?? [], text, summary: norm(t.summary).slice(0, 150) });
  }
}

// waga wzorca: log(N / liczba zadań z trafieniem) – rzadki wzorzec waży więcej
const rx = new Map(MATH_SKILLS.map((s) => [s.id, s.rx.map((r) => new RegExp(r, 'iu'))]));
const need = new Map(MATH_SKILLS.filter((s) => s.need).map((s) => [s.id, new RegExp(s.need, 'iu')]));
const idf = new Map();
for (const s of MATH_SKILLS) idf.set(s.id, rx.get(s.id).map((r) => Math.log((tasks.length + 1) / (tasks.filter((t) => r.test(t.text)).length + 1))));
// stare działy z arkuszy mają błędy (statystyka w „ciągach”, funkcje w „geometrii analitycznej”),
// więc dział zadania tylko zwiększa wynik umiejętności, a nie ogranicza wyboru
const TOPIC_BONUS = 1.6;
const MAX_SKILLS = 3;

const out = {};
const stats = { tasks: 0, guessed: 0, manual: 0, perSkill: Object.fromEntries(MATH_SKILLS.map((s) => [s.id, 0])) };
const guessedList = [];
const sample = [];
for (const t of tasks) {
  stats.tasks++;
  let skills = [];
  let guessed = false;
  const man = manual[t.exam]?.[t.nr];
  if (man) {
    skills = man;
    stats.manual++;
  } else {
    const lvl = t.level === 'podstawowy' ? 'P' : 'R';
    const scored = MATH_SKILLS.filter((s) => s.levels.includes(lvl) || t.level === 'rozszerzony')
      .filter((s) => !need.has(s.id) || need.get(s.id).test(t.text))
      .map((s) => {
        const v = rx.get(s.id).reduce((a, r, i) => a + (r.test(t.text) ? idf.get(s.id)[i] : 0), 0);
        return { s, v: v * (t.topics.includes(s.topic) ? TOPIC_BONUS : 1) };
      })
      .filter((x) => x.v > 0)
      .sort((a, b) => b.v - a.v);
    if (!scored.length) {
      const first = t.topics.map((tp) => skillsOfTopic(tp, t.level)[0]).find(Boolean);
      if (first) skills.push(first.id);
      guessed = true;
    } else {
      const top = scored[0].v;
      skills = scored.filter((x) => x.v >= 0.55 * top).slice(0, MAX_SKILLS).map((x) => x.s.id);
    }
  }
  skills = [...new Set(skills)];
  if (guessed) {
    stats.guessed++;
    guessedList.push(`${t.exam} ${t.nr} [${t.topics}] ${t.summary}`);
  }
  sample.push(`${t.exam} ${t.nr} => ${skills.join(', ')} | ${t.summary.slice(0, 110)}`);
  for (const s of skills) stats.perSkill[s] = (stats.perSkill[s] ?? 0) + 1;
  (out[t.exam] ??= {})[t.nr] = guessed ? { s: skills, zgadniete: true } : skills;
}

fs.writeFileSync(
  'data/umiejetnosci-zadan.json',
  JSON.stringify({ _opis: 'Umiejętności zadań CKE z matematyki (scripts/umiejetnosci.mjs). Lista: src/data/skills.ts. Poprawki ręczne: data/umiejetnosci-recznie.json.', ...out }, null, 1) + '\n',
);
console.log(`zadań ${stats.tasks}, ręcznie ${stats.manual}, bez trafienia ${stats.guessed}`);
if (process.argv.includes('--raport')) {
  for (const s of MATH_SKILLS) console.log(String(stats.perSkill[s.id]).padStart(4), s.levels.padEnd(2), s.id);
  console.log('\n--- bez trafienia ---\n' + guessedList.join('\n'));
}
if (process.argv.includes('--wszystkie')) {
  fs.writeFileSync(process.argv[process.argv.indexOf('--wszystkie') + 1], sample.join('\n') + '\n');
}
