import { redirect } from 'next/navigation';
import { getAllProblems } from '@/lib/content/loader';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parent = (await getAllProblems()).find((p) => p.activities?.some((a) => a.id === slug));
  redirect(
    parent
      ? '/problems/' + parent.meta.slug + '?practice=' + encodeURIComponent(slug)
      : '/problems',
  );
}
