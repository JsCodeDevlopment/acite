import type { ProblemStudyState } from '../progress/local-progress-schema';
type Practice = NonNullable<ProblemStudyState['practice']>;
export const intervals = [1, 3, 7, 14, 30];
export function record(
  previous: Practice | undefined,
  ok: boolean,
  assisted: boolean,
  review: boolean,
  now = Date.now(),
): Practice {
  const at = new Date(now).toISOString();
  const due = previous && Date.parse(previous.next) <= now;
  const independent = ok && !assisted;
  const advance = independent && due && review;
  const streak = independent
    ? Math.min(5, advance ? previous.streak + 1 : Math.max(1, previous?.streak ?? 0))
    : 0;
  const outcome = !ok ? 'retry' : assisted ? 'assisted' : streak >= 2 ? 'mastered' : 'independent';
  return {
    at,
    attempts: (previous?.attempts ?? 0) + 1,
    lastPass: ok ? at : previous?.lastPass,
    streak,
    outcome,
    next:
      previous && !due && independent && previous.streak > 0
        ? previous.next
        : new Date(now + intervals[Math.max(0, streak - 1)] * 86400000).toISOString(),
  };
}
