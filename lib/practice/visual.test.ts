import { expect, it } from 'vitest';
import { visualize } from './visual';
it('records intermediate sums and final result for a reference solution', async () => {
  const steps = await visualize({
    code: 'function resolver(x) {\n return x.reduce((s,v)=>s+v,0)\n}',
    args: [[2, 3, 4]],
  });
  expect(
    steps.filter((s) => s.snapshot.scalars?.valor).map((s) => s.snapshot.scalars?.valor),
  ).toEqual(['2', '5', '9']);
  expect(steps.at(-1)?.snapshot.scalars?.Resultado).toBe('9');
  expect(steps.every((s) => s.line === 2)).toBe(true);
});
it('captures a mutable output without changing the caller array', async () => {
  const input = [3, 4];
  const steps = await visualize({
    code: 'function update(x:number[]){for(let i=0;i<x.length;i++)x[i]++}',
    args: [input],
    mutate: true,
  });
  expect(input).toEqual([3, 4]);
  expect(steps.at(-1)?.snapshot.arrays?.[0].values).toEqual(['4', '5']);
});
