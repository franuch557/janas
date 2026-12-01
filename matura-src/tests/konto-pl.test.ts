import { describe, expect, it } from 'vitest';
import { userEmail, userFromEmail, validUser } from '../src/store/supabase';

describe('nazwa użytkownika z polskimi literami', () => {
  it('jest poprawna i ma jednoznaczny adres', () => {
    expect(validUser('Żółć_2027')).toBe(true);
    expect(userEmail('żółć')).toBe('+z+o+l+c@konto.matura2027.app');
    expect(userEmail('zolc')).toBe('zolc@konto.matura2027.app');
    expect(userEmail('ąa1')).not.toBe(userEmail('a1ą'));
    expect(userFromEmail('+z+o+l+c')).toBe('żółć');
  });
  it('stare konta bez polskich liter mają ten sam adres', () => {
    expect(userEmail('franek')).toBe('franek@konto.matura2027.app');
  });
});

import oral from '../data/ustny/pytania-jawne.json';
describe('pytania jawne na ustny', () => {
  it('nie mają doklejonej stopki z PDF', () => {
    for (const p of oral.pytania) {
      expect(p.tresc, `pytanie ${p.nr}`).not.toMatch(/Dz\.U\.|Informatorze|Niniejsza lista/);
      expect(p.tresc.length, `pytanie ${p.nr}`).toBeLessThan(400);
    }
  });
});
