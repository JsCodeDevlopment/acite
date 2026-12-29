import { describe, expect, it } from 'vitest';
import { prerequisites, studyExamples, systemsTrack } from '../content/study-path';
import { canSync } from '../content/language';
import { ProgressBlobSchema } from '../progress/local-progress-schema';
import { mergeProgressBlobs } from '../progress/merge-blobs';
import { getProblemSlugsDueForReview } from '../progress/review';
import { record } from './progress';
import { ranking, pairs } from './traces';
import { exercises } from './exercises';
import { runExercise } from './runner';

describe('laboratório', () => {
  it('covers both pilots and all four production exercises', () => {
    expect(Object.keys(exercises)).toHaveLength(20);
    for (const slug of systemsTrack.problemSlugs)
      expect(exercises[slug].cases.length).toBeGreaterThan(3);
  });
  it('keeps duplicate indices distinct', () => {
    expect(pairs([3, 3], 6)[1].detail).toContain('0 e 1');
    expect(pairs([3], 6)[0].detail).not.toContain('encontrado');
  });
  it('keeps the weakest candidate at the root and resolves ties', () => {
    expect(ranking([1, 1, 1, 2, 2, 3, 4, 4, 4, 4], 2).at(-1)?.cells).toEqual(['1 × 3', '4 × 4']);
    expect(ranking([7, 2, 8], 1).at(-1)?.cells).toEqual(['2 × 1']);
  });
  it('supports in-place contracts and rejects a repeated index', async () => {
    const result = await runExercise(
      'function moveZeroes(a:number[]){a.sort((x,y)=>Number(x===0)-Number(y===0))}',
      exercises['move-zeroes'],
      true,
    );
    expect(result.passed).toBe(4);
    expect(
      (await runExercise('function twoSum(){return [0,0]}', exercises['two-sum'])).passed,
    ).toBe(0);
  });
  it('normalizes only known references and bad examples', () => {
    expect(prerequisites(['trie', 'graph-representation'])).toEqual([
      'trie-prefix-tree',
      'graphs-intro-traversals',
    ]);
    const e = { input: 'nums = [2, 7, 11, 15], target = 17', output: '[0, 1]' };
    expect(studyExamples('two-sum', [e])[0].input).toContain('target = 9');
    expect(studyExamples('two-sum', [{ ...e, output: '[0, 3]' }])[0].input).toBe(e.input);
    expect(
      studyExamples('cidade-inteligente-dijkstra', [
        {
          input:
            'n = 4, roads = [[0,1,4],[0,2,1],[1,2,2],[1,3,1],[2,3,5]], start = 0, hospital = 3',
          output: '5',
        },
      ])[0].output,
    ).toBe('4');
  });
  it('does not sync mismatched translations', () => {
    expect(canSync('go', 'x', 'x\ny', [{ line: 2 }])).toBe(false);
    expect(canSync('typescript', 'x', 'x', [{ line: 2 }])).toBe(false);
  });
  it('persists the new schedule through a server merge', () => {
    const old = ProgressBlobSchema.parse({
      version: 1,
      problems: { a: { openedSolutions: ['x', 'y'] } },
    });
    const blob = ProgressBlobSchema.parse(old);
    const day = 86400000;
    blob.problems.a.practice = record(
      record(undefined, true, false, false, 0),
      true,
      false,
      true,
      day,
    );
    const merged = mergeProgressBlobs(old, blob);
    expect(getProblemSlugsDueForReview(merged, 1, day * 2)).toEqual([]);
    expect(getProblemSlugsDueForReview(merged, 3, day * 4)).toEqual(['a']);
    expect(getProblemSlugsDueForReview(merged, 30, day * 31)).toEqual(['a']);
  });
});
