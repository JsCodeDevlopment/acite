import { exercises } from '@/lib/practice/exercises';
import Link from 'next/link';
import { PracticeLab } from './practice-lab';
import { activitySpec } from '@/lib/practice/editorial';
import { MarkdownArticle } from '@/components/markdown/markdown-article';
import { renderMarkdown } from '@/lib/content/markdown';
import type { Problem } from '@/lib/content/schemas';
export function ProblemExercises({ problem, selected }: { problem: Problem; selected?: string }) {
  const { activities, meta } = problem;
  if (!activities) return <PracticeLab slug={meta.slug} exercise={exercises[meta.slug]} />;
  const current =
    activities.find((a) => a.id === selected) ??
    activities.find((a) => a.id === 'principal') ??
    activities[0];
  if (!current) return <p>Ainda não há exercícios para este problema.</p>;
  const key = current.id === 'principal' ? meta.slug : current.id;
  return (
    <div className="space-y-6">
      {activities.length > 1 && (
        <nav aria-label="Exercícios deste problema" className="grid gap-2 sm:grid-cols-2">
          {activities.map((a, i) => (
            <Link
              key={a.id}
              scroll={false}
              prefetch={false}
              aria-current={a === current ? 'page' : undefined}
              href={'/problems/' + meta.slug + '?practice=' + a.id}
              className={
                'flex gap-3 border px-3 py-2 text-sm ' +
                (a === current ? 'bg-indigo-600 text-white border-indigo-600' : 'hover:bg-muted')
              }
            >
              <span className="font-mono">{String(i + 1).padStart(2, '0')}</span>
              {a.title}
            </Link>
          ))}
        </nav>
      )}
      <h2 className="font-bold text-xl">{current.title}</h2>
      <MarkdownArticle
        key={key + '-body'}
        html={current.body ? renderMarkdown(current.body) : problem.descriptionHtml}
        className="prose dark:prose-invert max-w-none break-words"
      />
      {current.reference && (
        <p className="text-sm text-muted-foreground">
          Abra a aba <strong>Soluções</strong> para acompanhar esta variação passo a passo.
        </p>
      )}
      <PracticeLab key={key} slug={key} exercise={activitySpec(current)} />
    </div>
  );
}
