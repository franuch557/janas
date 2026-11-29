// Nagrania próbnej matury ustnej: pliki audio w IndexedDB (tylko na tym urządzeniu),
// lista podejść w localStorage. Każda operacja w try/catch: brak IndexedDB nie wywraca aplikacji.

import { lsGet, lsSet } from './local';

const DB = 'matura2027-nagrania';
const STORE = 'audio';
const LS = 'matura2027-ustny-proby';
export const KEEP = 10;

export interface OralAttempt {
  id: string;
  at: number;
  /** numer pytania jawnego */
  nr: string;
  /** id zadania 2 (zbiór CKE) */
  z2: string | null;
  note: string;
  /** sekundy wypowiedzi i rozmowy */
  sec: number;
  secTalk: number;
  checks: boolean[];
}

function open(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | null> {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const t = db.transaction(STORE, mode);
      const r = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(r ? (r.result as T) : null);
      t.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export const saveRecording = (key: string, blob: Blob) => tx('readwrite', (s) => void s.put(blob, key));
export const getRecording = async (key: string): Promise<Blob | null> => {
  const r = await tx<unknown>('readonly', (s) => s.get(key));
  return r instanceof Blob ? r : null;
};
const deleteRecording = (key: string) => tx('readwrite', (s) => void s.delete(key));

export function readAttempts(): OralAttempt[] {
  try {
    const v = JSON.parse(lsGet(LS) ?? '[]') as OralAttempt[];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Zapisuje podejście; starsze niż KEEP ostatnich tracą nagrania i wypadają z listy. */
export function saveAttempt(a: OralAttempt): void {
  const all = [a, ...readAttempts().filter((x) => x.id !== a.id)];
  for (const old of all.slice(KEEP)) {
    void deleteRecording(`${old.id}-w`);
    void deleteRecording(`${old.id}-r`);
  }
  lsSet(LS, JSON.stringify(all.slice(0, KEEP)));
}

/** Najlepszy format nagrania obsługiwany przez przeglądarkę (Safari na iPhonie: audio/mp4). */
export function recorderMime(): string | undefined {
  try {
    if (typeof MediaRecorder === 'undefined') return undefined;
    return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((m) => MediaRecorder.isTypeSupported(m));
  } catch {
    return undefined;
  }
}

export const canRecord = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
