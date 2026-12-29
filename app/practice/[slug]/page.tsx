import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { userHasPro } from '@/lib/billing/entitlements';
import { drills, drillSpec } from '@/lib/practice/drills';
import { RequireAuth } from '@/components/auth/require-auth';
import { UpgradePrompt } from '@/components/billing/upgrade-prompt';
import { PracticeLab } from '@/components/problem/practice-lab';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = drills.find((i) => i.slug === slug);
  if (!d) notFound();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    return (
      <RequireAuth>
        <div />
      </RequireAuth>
    );
  const pro = await userHasPro(session.user.id);
  const next = drills.slice(drills.indexOf(d) + 1).find((i) => pro || i.free);
  return (
    <RequireAuth>
      <main className="mx-auto max-w-6xl px-5 py-10 space-y-6">
        <Link href="/practice" className="text-sm underline">
          ← Todos os exercícios
        </Link>
        <p className="font-mono text-indigo-500">
          {d.topic} / {d.order + 1} de 10
        </p>
        <h1 className="font-bold text-3xl">{d.goal}</h1>
        {d.free || pro ? (
          <>
            <p>{d.context}</p>
            <PracticeLab key={slug} slug={slug} exercise={drillSpec(d)} />
          </>
        ) : (
          <UpgradePrompt context={d.topic} hideLogin />
        )}
        {next && (
          <Link className="block border-t pt-5 font-semibold" href={'/practice/' + next.slug}>
            Próximo · {next.topic} →
          </Link>
        )}
      </main>
    </RequireAuth>
  );
}
