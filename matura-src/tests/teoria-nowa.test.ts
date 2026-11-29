import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseTheory } from '../src/logic/theory';
import { HUMAN_TOPICS } from '../src/data/teoriaZrodla';

const dirs = ['data/teoria-matematyka', 'data/teoria-polski', 'data/teoria-angielski'];

describe('teoria: wszystkie pliki dają lekcje, przykłady i „Sprawdź się” z wynikiem', () => {
  for (const dir of dirs) {
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
      it(`${dir}/${f}`, () => {
        const t = parseTheory(readFileSync(`${dir}/${f}`, 'utf8'));
        expect(t.lessons.length).toBeGreaterThan(0);
        for (const l of t.lessons) {
          expect(l.title.length).toBeGreaterThan(2);
          for (const ex of l.examples) {
            expect(ex.task.length).toBeGreaterThan(5);
            if (ex.self) expect(ex.check).toBeTruthy();
          }
        }
      });
    }
  }
  it('każdy temat z polskiego i angielskiego ma plik', () => {
    for (const t of HUMAN_TOPICS) {
      const dir = t.subject === 'pol-p' ? 'data/teoria-polski' : 'data/teoria-angielski';
      expect(readdirSync(dir)).toContain(`${t.id}.md`);
    }
  });
});
