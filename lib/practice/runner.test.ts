import { expect, it } from 'vitest';
import { exercises } from './exercises';
import { runExercise } from './runner';
import { record } from './progress';
const spec = exercises['two-sum'];
it('executes typed code with indices in either order', async () => {
  const result = await runExercise(
    'function twoSum(nums:number[],target:number){for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)if(nums[i]+nums[j]===target)return [j,i]}',
    spec,
    true,
  );
  expect(result).toEqual({ passed: 5, total: 5 });
});
it('stops infinite loops and does not expose the page', async () => {
  expect((await runExercise('function twoSum(){while(true){}}', spec)).error).toBeTruthy();
  expect((await runExercise('function twoSum(){return document.cookie}', spec)).error).toBeTruthy();
});
it('requires independent success on a later review', () => {
  const a = record(undefined, true, false, false, 0);
  expect(record(a, true, false, true, 1000).streak).toBe(1);
  expect(record(a, true, true, true, 86400000).outcome).toBe('assisted');
  expect(record(a, true, false, true, 86400000).outcome).toBe('mastered');
});
