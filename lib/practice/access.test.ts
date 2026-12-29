import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, it, vi, expect } from 'vitest';
import Page from '@/app/practice/[slug]/page';
import { drills } from './drills';
const account = vi.hoisted(() => ({
  logged: true,
  status: 'active',
  currentPeriodEnd: new Date(Date.now() + 86400000),
}));
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/auth', () => ({
  auth: { api: { getSession: async () => (account.logged ? { user: { id: 'student' } } : null) } },
}));
vi.mock('@/lib/db', () => ({
  db: { select: () => ({ from: () => ({ where: () => ({ limit: async () => [account] }) }) }) },
}));
vi.mock('@/components/auth/require-auth', () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) =>
    account.logged ? children : 'LOGIN',
}));
vi.mock('@/components/billing/upgrade-prompt', () => ({ UpgradePrompt: () => 'UPGRADE' }));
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
    const html = renderToStaticMarkup(
      await Page({ params: Promise.resolve({ slug: drills[index].slug }) }),
    );
    expect(html).toContain(expected);
    if (expected !== 'EDITOR') expect(html).not.toContain('EDITOR');
  },
);
