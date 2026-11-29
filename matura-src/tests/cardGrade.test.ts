import { describe, expect, it } from 'vitest';
import { gradeAnswer, keywordScore, normalize, similarity } from '../src/logic/cardGrade';

describe('automatyczna ocena fiszek', () => {
  it('ignoruje wielkość liter i polskie znaki', () => {
    expect(normalize('Łódź, Żółć!')).toBe('lodz zolc');
    expect(similarity('grunwald', 'Grunwald')).toBe(1);
  });

  it('bezbłędna szybka odpowiedź to „łatwe”, wolna to „dobrze”', () => {
    expect(gradeAnswer('1410', '1410', 3).grade).toBe('easy');
    expect(gradeAnswer('1410', '1410', 40).grade).toBe('good');
  });

  it('literówka to „trudne”, zła odpowiedź to „nie umiem”', () => {
    expect(gradeAnswer('Kochanowsky', 'Kochanowski', 5).grade).toBe('good');
    expect(gradeAnswer('Kohanowsk', 'Kochanowski', 5).grade).toBe('hard');
    expect(gradeAnswer('Mickiewicz', 'Kochanowski', 5).grade).toBe('again');
    expect(gradeAnswer('', 'Kochanowski', 5).grade).toBe('again');
  });

  it('akceptuje warianty rozdzielone średnikiem', () => {
    expect(gradeAnswer('kotek', 'kot; kotek', 20).kind).toBe('dobrze');
  });

  it('długą odpowiedź ocenia po słowach kluczowych, odmiana nie przeszkadza', () => {
    const back = 'Tren to utwór żałobny opłakujący zmarłą osobę';
    expect(keywordScore('utwor zalobny, oplakuje zmarlego', back)).toBeGreaterThan(0.6);
    expect(gradeAnswer('utwór żałobny opłakujący zmarłą osobę', back, 60).kind).toBe('dobrze');
    expect(gradeAnswer('wiersz o miłości', back, 10).kind).toBe('źle');
  });
});
