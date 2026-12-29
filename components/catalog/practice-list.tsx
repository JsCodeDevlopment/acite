'use client';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { listen, snapshot } from './practice-summary';
import { loadProgressBlob } from '@/lib/progress/local-progress';
import type { Drill } from '@/lib/practice/drills';
export function PracticeList({
  items,
}: {
  items: Pick<Drill, 'topic' | 'goal' | 'free' | 'slug'>[];
}) {
  const saved = useSyncExternalStore(listen, snapshot, () => null);
  const states = saved ? loadProgressBlob().problems : {};
  return (
    <div className="space-y-3">
      {Array.from(new Set(items.map((i) => i.topic))).map((topic, index) => {
        const unit = items.filter((i) => i.topic === topic);
        const done = unit.filter((i) => states[i.slug]?.practice?.lastPass).length;
        return (
          <details key={topic} open={index === 0} className="border border-border bg-card">
            <summary className="cursor-pointer p-4 font-bold">
              <span className="font-mono text-indigo-500 mr-3">
                {String(index + 1).padStart(2, '0')}
              </span>
              {topic}
              <span className="float-right font-mono text-muted-foreground">{done}/10</span>
            </summary>
            {unit.map((i) => (
              <Link
                key={i.slug}
                prefetch={false}
                className="flex justify-between items-center gap-3 p-4 border-t hover:bg-muted"
                href={'/practice/' + i.slug}
              >
                <span>
                  {states[i.slug]?.practice?.lastPass ? '✓ ' : ''}
                  {i.goal}
                </span>
                <span className="text-xs font-mono">{i.free ? 'Grátis' : 'Pro'}</span>
              </Link>
            ))}
          </details>
        );
      })}
    </div>
  );
}
