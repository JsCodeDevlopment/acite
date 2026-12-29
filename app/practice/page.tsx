import Link from 'next/link';
import { drills } from '@/lib/practice/drills';
import { RequireAuth } from '@/components/auth/require-auth';
import { PracticeList } from '@/components/catalog/practice-list';
export default function Page() {
  return (
    <RequireAuth>
      <main className="mx-auto max-w-5xl px-5 py-10 space-y-6">
        <Link className="text-sm underline" href="/problems">
          ← Problemas guiados
        </Link>
        <h1 className="text-4xl font-bold">Prática por tema</h1>
        <p>
          10 temas · 100 exercícios de código. Os dois primeiros de cada tema são gratuitos. Resolva
          em JavaScript ou TypeScript e volte para revisar com um caso novo.
        </p>
        <PracticeList
          items={drills.map(({ slug, topic, goal, free }) => ({ slug, topic, goal, free }))}
        />
      </main>
    </RequireAuth>
  );
}
