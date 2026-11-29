// Ikony aplikacji z logo (kratka odpowiedzi CKE): public/icon.svg i PNG do ekranu telefonu.
// Użycie: node tools/ikony.mjs
import { writeFileSync } from 'node:fs';
import { createCanvas } from '@napi-rs/canvas';

const BLUE = '#2f55f5';
const WHITE = '#ffffff';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${BLUE}"/><g fill="none" stroke="${WHITE}" stroke-width="2" opacity=".55"><circle cx="11" cy="11" r="4.25"/><circle cx="21" cy="11" r="4.25"/><circle cx="11" cy="21" r="4.25"/></g><circle cx="21" cy="21" r="5.25" fill="${WHITE}"/><path d="M18.6 21.1l1.7 1.7 3.2-3.6" fill="none" stroke="${BLUE}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
writeFileSync(new URL('../public/icon.svg', import.meta.url), svg);

/** PNG: pełny kwadrat (system sam zaokrągla rogi), znak w strefie bezpiecznej. */
function png(size, file) {
  const c = createCanvas(size, size);
  const g = c.getContext('2d');
  g.fillStyle = BLUE;
  g.fillRect(0, 0, size, size);
  const k = (size * 0.8) / 32;
  const o = size * 0.1;
  g.translate(o, o);
  g.scale(k, k);
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 2;
  for (const [x, y] of [[11, 11], [21, 11], [11, 21]]) {
    g.beginPath();
    g.arc(x, y, 4.25, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = WHITE;
  g.beginPath();
  g.arc(21, 21, 5.25, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = BLUE;
  g.lineWidth = 1.9;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(18.6, 21.1);
  g.lineTo(20.3, 22.8);
  g.lineTo(23.5, 19.2);
  g.stroke();
  writeFileSync(new URL(`../public/${file}`, import.meta.url), c.toBuffer('image/png'));
}
png(180, 'apple-touch-icon.png');
png(192, 'icon-192.png');
png(512, 'icon-512.png');

writeFileSync(
  new URL('../public/manifest.webmanifest', import.meta.url),
  JSON.stringify(
    {
      name: 'Matura 2027',
      short_name: 'Matura 2027',
      start_url: './',
      display: 'standalone',
      background_color: '#f4f5f7',
      theme_color: BLUE,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log('Ikony zapisane w public/.');
