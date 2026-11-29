// Service worker strony Matura 2027: aplikacja działa bez internetu.
// - przy instalacji zapisuje „powłokę” (index.html, skrypty, style, czcionki, ikony),
// - pliki CKE (pakiety, obrazy, nagrania) trzyma w osobnej pamięci, gdy raz się je otworzy
//   albo gdy uczeń kliknie „Pobierz wszystko” w ustawieniach,
// - przy powiadomieniu push pokazuje przypomnienie o nauce.
// WERSJA podmienia tools/offline-lista.mjs przy budowaniu strony.
const WERSJA = '__WERSJA__';
const SHELL = `shell-${WERSJA}`;
const DANE = 'cke-v1';
const scope = new URL(self.registration.scope);
const rel = (url) => (url.startsWith(scope.href) ? url.slice(scope.href.length) : null);

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const r = await fetch('offline.json', { cache: 'reload' });
      const lista = await r.json();
      const c = await caches.open(SHELL);
      await c.addAll(['./', ...lista.shell]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith('shell-') && k !== SHELL) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

async function zSieci(req, cacheName) {
  const r = await fetch(req);
  if (r.ok && r.status === 200) {
    const c = await caches.open(cacheName);
    await c.put(req, r.clone());
  }
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const path = rel(req.url);
  if (path == null) return; // inne serwery (Supabase, modele) bez zmian
  if (req.method === 'HEAD' && path.startsWith('cke/')) {
    // sprawdzanie, czy pakiet arkusza istnieje: offline wystarczy, że jest w pamięci
    e.respondWith(
      fetch(req).catch(async () => {
        const hit = await caches.match(new Request(req.url), { ignoreSearch: true });
        if (!hit) throw new Error('offline');
        return new Response(null, { status: 200, headers: { 'content-type': hit.headers.get('content-type') ?? 'application/json' } });
      }),
    );
    return;
  }
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (r.ok) void caches.open(SHELL).then((c) => c.put('./', r.clone()));
          return r;
        })
        .catch(async () => (await caches.match('./', { cacheName: SHELL })) ?? Response.error()),
    );
    return;
  }
  if (req.headers.has('range')) {
    // nagrania: Safari prosi o fragmenty pliku, odpowiadam z całego pliku w pamięci
    e.respondWith(zakres(req));
    return;
  }
  if (path.startsWith('cke/') && path.endsWith('.json')) {
    // pakiety są małe i mogą się zmienić: najpierw sieć, offline z pamięci
    e.respondWith(zSieci(req, DANE).catch(async () => (await caches.match(req, { ignoreSearch: true })) ?? Response.error()));
    return;
  }
  e.respondWith(
    (async () => {
      const hit = await caches.match(req, { ignoreSearch: true });
      if (hit) return hit;
      return zSieci(req, path.startsWith('cke/') ? DANE : SHELL);
    })(),
  );
});

async function zakres(req) {
  let hit = await caches.match(new Request(req.url), { ignoreSearch: true });
  if (!hit) {
    try {
      return await fetch(req);
    } catch {
      return Response.error();
    }
  }
  const buf = await hit.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') ?? '');
  const size = buf.byteLength;
  let start = m && m[1] ? Number(m[1]) : 0;
  let end = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'content-type': hit.headers.get('content-type') ?? 'audio/mpeg',
      'content-range': `bytes ${start}-${end}/${size}`,
      'content-length': String(end - start + 1),
      'accept-ranges': 'bytes',
    },
  });
}

// ---------- przypomnienia (Web Push) ----------

self.addEventListener('push', (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || 'Matura 2027', {
      body: d.body || 'Czas na naukę. 15 minut wystarczy, żeby utrzymać serię.',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'przypomnienie',
      data: { url: d.url || './#start' },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './#start', scope).href;
  e.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of all) {
        if ('focus' in c) {
          await c.focus();
          if ('navigate' in c) await c.navigate(url).catch(() => {});
          return;
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
