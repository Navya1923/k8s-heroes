import { describe, expect, it } from 'vitest';
import { scenarios } from './scenarios';

describe('scenarios', () => {
  it('have unique ids', () => {
    const ids = scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const s of scenarios) {
    it(`${s.id}: the correct answers are among the options`, () => {
      expect(s.causes.map((c) => c.id)).toContain(s.correctCause);
      expect(s.fixes.map((f) => f.id)).toContain(s.correctFix);
    });

    it(`${s.id}: get pods output mentions the pod`, () => {
      expect(s.outputs.getPods).toContain(s.podName);
    });
  }
});