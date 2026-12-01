// Duże dane (arkusze CKE, lektury) są w osobnych plikach: główny skrypt jest mniejszy, a po zmianie
// samego kodu przeglądarka nie pobiera ich od nowa. Wczytuję je równolegle przed pierwszym ekranem.
import { setExams } from './catalog';
import { setBooksData } from './books';
import { setKatex } from '../ui/MathText';

let loading: Promise<void> | null = null;

export function loadData(): Promise<void> {
  return (loading ??= Promise.all([import('../../data/exams.json'), import('./booksData'), import('katex'), import('../../data/umiejetnosci-zadan.json')]).then(([ex, books, k, sk]) => {
    setKatex(k.default);
    setExams(ex.default, sk.default);
    setBooksData(books.default);
  }));
}
