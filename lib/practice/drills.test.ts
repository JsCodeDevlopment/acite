import { expect, it } from 'vitest';
import { drills, drillSpec } from './drills';
import { lessons } from './lessons';
import { exercises } from './exercises';
import { runExercise } from './runner';
it('covers all guided exercises with valid frames', () => {
  expect(Object.keys(lessons).sort()).toEqual(Object.keys(exercises).sort());
  for (const [slug, lesson] of Object.entries(lessons)) {
    const [, , , , ...frames] = lesson;
    if (!['two-sum', 'top-k-streams-heap'].includes(slug)) expect(frames.length).toBeGreaterThan(1);
    for (const [cells, focus] of frames)
      expect(focus.every((i) => i >= 0 && i < cells.split(' ').length)).toBe(true);
  }
});
it('provides 100 unique drills with nonconstant results before review', () => {
  expect(new Set(drills.map((d) => d.slug)).size).toBe(100);
  expect(drills.filter((d) => d.free)).toHaveLength(20);
  for (const d of drills) {
    const cases = drillSpec(d).cases;
    expect(cases.length).toBeGreaterThanOrEqual(5);
    expect(
      cases.every((c) => Number.isFinite(c[1])),
      d.slug,
    ).toBe(true);
    expect(new Set(cases.slice(0, -1).map((c) => c[1])).size, d.slug).toBeGreaterThan(1);
  }
});
it('evaluates JS including the extra review case', async () => {
  const spec = drillSpec(drills[0]);
  const result = await runExercise(
    'function resolver(x){return x.reduce((a,b)=>a+Math.max(b,0),0)}',
    spec,
    true,
    'javascript',
  );
  expect(result.passed).toBe(spec.cases.length);
});
it('checks disconnected graphs and odd cycles', () => {
  const solve = drills.find((d) => d.slug === 'pratica-bipartido')!.solve;
  expect(solve([1, 2, 2, 3, 3, 1])).toBe(0);
  expect(solve([0, 1, 1, 2, 2, 3, 3, 0])).toBe(1);
});
