'use client';
import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { loadProgressBlob, PROGRESS_STORAGE_KEY } from '@/lib/progress/local-progress';
import type { ProblemsCatalogProblem } from '@/lib/catalog/problem-card-model';
import { categoryLabelPt } from '@/lib/catalog/category-labels';

export function listen(notify: () => void) {
  window.addEventListener('algoria-progress', notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener('algoria-progress', notify);
    window.removeEventListener('storage', notify);
  };
}
export function snapshot() {
  try {
    return localStorage.getItem(PROGRESS_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}
export function PracticeSummary({ problems }: { problems: ProblemsCatalogProblem[] }) {
  const saved = useSyncExternalStore(listen, snapshot, () => null);
  const states = saved ? loadProgressBlob().problems : {};
  const attempted = problems.filter((p) => states[p.slug]?.practice);
  const solved = attempted.filter((p) => states[p.slug].practice?.lastPass);
  const independent = solved.filter((p) => states[p.slug].practice?.streak);
  const topics = [...new Set(attempted.flatMap((p) => p.categories))];
  const next =
    attempted.find((p) => states[p.slug].practice?.outcome === 'retry') ??
    [...problems]
      .sort((a, b) => (a.recommendedOrder ?? 999) - (b.recommendedOrder ?? 999))
      .find((p) => p.access === 'free' && !states[p.slug]?.practice?.lastPass);
  return (
    <section className="mb-6 border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-lg">Laboratório de algoritmos</h2>
          <p className="text-sm text-muted-foreground">
            {attempted.length
              ? solved.length +
                ' resolvidos · ' +
                independent.length +
                ' sem dicas na última prática'
              : 'Abra um problema e escolha Praticar para testar seu código TypeScript ou JavaScript.'}
          </p>
        </div>
        <Link className="text-sm font-semibold underline underline-offset-4" href="/practice">
          100 exercícios por tema →
        </Link>
        {next && (
          <Link
            className="bg-indigo-600 px-4 py-2 text-sm text-white font-semibold"
            href={'/problems/' + next.slug + '?practice=1'}
          >
            Praticar · {next.title} →
          </Link>
        )}
      </div>
      {topics.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const total = problems.filter((p) => p.categories.includes(topic)).length;
            const count = independent.filter((p) => p.categories.includes(topic)).length;
            return (
              <div key={topic}>
                <div className="flex justify-between text-sm">
                  <span>{categoryLabelPt(topic)}</span>
                  <span className="font-mono">
                    {count}/{total}
                  </span>
                </div>
                <div className="mt-2 h-1 bg-muted">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: (100 * count) / total + '%' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
