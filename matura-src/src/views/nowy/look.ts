// Switch between the classic look and style B (the default).
// Remembered per device only: it is a trial, not part of the synced state.

import { useSyncExternalStore } from 'react';

const KEY = 'matura2027-nowy';
const listeners = new Set<() => void>();
let on = (() => {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
})();

export function setNewLook(v: boolean) {
  if (on === v) return;
  on = v;
  try {
    localStorage.setItem(KEY, v ? '1' : '0');
  } catch {
    /* works until the page is closed */
  }
  listeners.forEach((l) => l());
}

export function useNewLook(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => on,
  );
}
