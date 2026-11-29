// Tryb offline: rejestracja service workera (tylko strona GitHub Pages) i pobieranie
// wszystkich plików CKE (pakiety, obrazy, nagrania) do pamięci telefonu.

const DANE = 'cke-v1';

export const offlineEnabled = (): boolean =>
  import.meta.env.MODE === 'pages' && typeof navigator !== 'undefined' && 'serviceWorker' in navigator && !(window as unknown as { claude?: unknown }).claude;

export function registerOffline(): void {
  if (!offlineEnabled()) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* bez service workera aplikacja działa jak dotąd, tylko online */
    });
  });
}

export function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

/** Aplikacja otwarta z ekranu początkowego (zainstalowana). */
export function isInstalled(): boolean {
  try {
    return matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
  } catch {
    return false;
  }
}

type Lista = { wersja: string; shell: string[]; dane: [string, number][] };

async function lista(): Promise<Lista> {
  const r = await fetch('offline.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('brak listy');
  return (await r.json()) as Lista;
}

export type OfflineStan = { total: number; have: number; bytes: number; haveBytes: number };

/** Ile plików z pełnej listy jest już w pamięci. */
export async function offlineStan(): Promise<OfflineStan | null> {
  if (!offlineEnabled() || !('caches' in window)) return null;
  try {
    const l = await lista();
    const c = await caches.open(DANE);
    const keys = new Set((await c.keys()).map((k) => new URL(k.url).pathname));
    const base = new URL('.', location.href).pathname;
    let have = 0;
    let haveBytes = 0;
    for (const [p, s] of l.dane) {
      if (keys.has(base + p)) {
        have++;
        haveBytes += s;
      }
    }
    return { total: l.dane.length, have, bytes: l.dane.reduce((a, [, s]) => a + s, 0), haveBytes };
  } catch {
    return null;
  }
}

/**
 * Pobiera brakujące pliki (po 6 naraz). Postęp w bajtach; przerwanie przez signal.
 * Zwraca liczbę plików, których nie udało się pobrać.
 */
export async function downloadAll(onProgress: (done: number, total: number) => void, signal: AbortSignal): Promise<number> {
  const l = await lista();
  try {
    await navigator.storage?.persist?.();
  } catch {
    /* przeglądarka sama decyduje */
  }
  const c = await caches.open(DANE);
  const keys = new Set((await c.keys()).map((k) => new URL(k.url).pathname));
  const base = new URL('.', location.href).pathname;
  const total = l.dane.reduce((a, [, s]) => a + s, 0);
  let done = l.dane.filter(([p]) => keys.has(base + p)).reduce((a, [, s]) => a + s, 0);
  const todo = l.dane.filter(([p]) => !keys.has(base + p));
  let failed = 0;
  onProgress(done, total);
  let i = 0;
  const worker = async () => {
    while (i < todo.length && !signal.aborted) {
      const [p, s] = todo[i++];
      try {
        const r = await fetch(p, { signal });
        if (r.ok) await c.put(new URL(p, location.href).href, r);
        else failed++;
      } catch {
        if (signal.aborted) return;
        failed++;
      }
      done += s;
      onProgress(done, total);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return failed;
}

export async function clearOffline(): Promise<void> {
  await caches.delete(DANE);
}

export async function storageInfo(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    return e && e.quota ? { usage: e.usage ?? 0, quota: e.quota } : null;
  } catch {
    return null;
  }
}

export const fmtMb = (b: number) => `${Math.round(b / 1e6)} MB`;
