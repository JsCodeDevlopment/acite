import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, it, vi, expect } from 'vitest';
import { userHasPro } from '@/lib/billing/entitlements';
import { isProblemUnlockedForUser } from '@/lib/billing/tiering';
import { ProblemExercises } from '@/components/problem/problem-exercises';
import { catalog, checkCatalog } from '../../scripts/practice-catalog';
import type { Problem } from '@/lib/content/schemas';
import { activityError } from './editorial';
const account = vi.hoisted(() => ({
  logged: true,
  status: 'active',
  currentPeriodEnd: new Date(Date.now() + 86400000),
}));
vi.mock('@/lib/db', () => ({
  db: { select: () => ({ from: () => ({ where: () => ({ limit: async () => [account] }) }) }) },
}));
vi.mock('@/components/markdown/markdown-article', () => ({ MarkdownArticle: () => null }));
vi.mock('@/components/problem/practice-lab', () => ({
  PracticeLab: ({ exercise }: { exercise: { cases: unknown[] } }) =>
    exercise.cases.length ? 'EDITOR' : 'EMPTY',
}));
vi.stubGlobal('React', React);
afterAll(() => vi.unstubAllGlobals());
it.each([
  [false, 'active', 1, 0, 'LOGIN'],
  [true, 'canceled', 1, 0, 'EDITOR'],
  [true, 'canceled', 1, 2, 'UPGRADE'],
  [true, 'active', -1, 2, 'UPGRADE'],
  [true, 'trialing', 1, 2, 'EDITOR'],
  [true, 'active', 1, 2, 'EDITOR'],
] as const)(
  'checks session %s subscription %s expiry %i drill %i',
  async (logged, status, days, index, expected) => {
    Object.assign(account, {
      logged,
      status,
      currentPeriodEnd: new Date(Date.now() + days * 86400000),
    });
    const allowed = isProblemUnlockedForUser(
      index === 0 ? 'free' : 'pro',
      await userHasPro(logged ? 'student' : undefined),
    );
    const problem = { meta: { slug: 'two-sum' }, activities: catalog.get('two-sum') } as Problem;
    const html = !logged
      ? 'LOGIN'
      : allowed
        ? renderToStaticMarkup(
            React.createElement(ProblemExercises, { problem, selected: 'pratica-pares-iguais' }),
          )
        : 'UPGRADE';
    if (logged && allowed) expect(html).toContain('aria-current="page"');
    expect(html).toContain(expected);
    if (expected !== 'EDITOR') expect(html).not.toContain('EDITOR');
  },
);

it('validates all activities and new solutions', async () => {
  await checkCatalog();
});
it('rejects broken tests and duplicate ids', () => {
  const a = catalog.get('two-sum')![0];
  expect(activityError([a, a])).toBeTruthy();
  expect(activityError([{ ...a, tests: '[]' }])).toBeTruthy();
});
