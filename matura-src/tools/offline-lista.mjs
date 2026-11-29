// Lista plików do trybu offline (offline.json) i wersja w sw.js.
// - shell: to, co service worker zapisuje od razu (strona, skrypty, style, czcionki, ikony);
//   bez dużych plików silnika modelu (WASM), które pobierają się dopiero przy użyciu,
// - dane: wszystkie pozostałe pliki strony (pakiety i obrazy CKE, nagrania, WASM) z rozmiarami,
//   do przycisku „Pobierz wszystko” w ustawieniach.
//
// Użycie: node tools/offline-lista.mjs [katalog strony]   (domyślnie dist-pages/matura-2027)
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = process.argv[2] ?? fileURLToPath(new URL('../dist-pages/matura-2027/', import.meta.url));
const SKIP = new Set(['offline.json', 'sw.js', 'index.html', '.nojekyll']);
const BIG = 3_000_000;

function walk(dir, out = []) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.')) continue;
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const shell = [];
const dane = [];
const hash = createHash('sha1');
for (const p of walk(site).sort()) {
  const r = relative(site, p).split(sep).join('/');
  if (SKIP.has(r)) continue;
  const size = statSync(p).size;
  const core = !r.startsWith('cke/') && size < BIG;
  if (core) {
    shell.push(r);
    hash.update(r);
  } else dane.push([r, size]);
}
hash.update(readFileSync(join(site, 'index.html')));
const wersja = hash.digest('hex').slice(0, 10);
writeFileSync(join(site, 'offline.json'), JSON.stringify({ wersja, shell, dane }));
const sw = join(site, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8').replace('__WERSJA__', wersja));
const mb = (n) => (n / 1e6).toFixed(0);
console.log(`Offline: wersja ${wersja}, powłoka ${shell.length} plików, dane ${dane.length} plików (${mb(dane.reduce((a, [, s]) => a + s, 0))} MB).`);
