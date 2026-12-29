'use client';
import { useState } from 'react';
import { useSimulation } from '@/hooks/use-simulation';
import { Button } from '@/components/ui/button';
import type { Activity } from '@/lib/practice/editorial';
import { activitySpec } from '@/lib/practice/editorial';
export function VariationSolution({ activity }: { activity: Activity }) {
  const [index, setIndex] = useState(0);
  const spec = activitySpec(activity);
  const code = activity.reference ?? '';
  const { trace, run, message } = useSimulation(activity.id, 'reference', undefined, undefined, {
    code,
    args: spec.cases[0][0],
    entry: activity.signature.split('(')[0],
    mutate: activity.rule === 'mutate',
  });
  const step = trace?.[index];
  function start() {
    try {
      sessionStorage.setItem(
        'acite:practice:' + activity.id + ':help',
        new Date().toISOString().slice(0, 10),
      );
    } catch {}
    setIndex(0);
    run();
  }
  if (!code) return null;
  return (
    <section className="border bg-card p-5 space-y-4 mb-8">
      <h2 className="text-xl font-semibold">Solução da variação · {activity.title}</h2>
      <p>{activity.hint}</p>
      {!step || !trace ? (
        <Button disabled={message === 'Gerando passos…'} onClick={start}>
          Ver resolução passo a passo
        </Button>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="mr-auto font-mono text-sm">
              Passo {index + 1} de {trace.length}
            </span>
            <Button variant="outline" onClick={() => setIndex(0)}>
              Reiniciar
            </Button>
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              Anterior
            </Button>
            <Button disabled={index + 1 >= trace.length} onClick={() => setIndex(index + 1)}>
              Avançar
            </Button>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <pre className="border bg-background text-foreground py-3 overflow-auto max-h-96 text-sm">
              {code.split('\n').map((line, i) => (
                <span
                  key={i}
                  className={
                    'block w-fit min-w-full px-3 ' +
                    (step.line === i + 1 ? 'bg-indigo-600 text-white' : '')
                  }
                >
                  <span className="mr-4 opacity-70">{i + 1}</span>
                  {line}
                </span>
              ))}
            </pre>
            <div className="border p-4 space-y-4 min-w-0" aria-live="polite">
              <h3 className="font-bold">{step.snapshot.caption}</h3>
              {step.snapshot.arrays?.map((a) => (
                <div key={a.label}>
                  <div className="font-mono mb-2">{a.label}</div>
                  <div className="flex flex-wrap gap-1">
                    {a.values.map((v, i) => (
                      <span
                        key={i}
                        className={
                          'font-mono p-2 break-all border ' +
                          (a.highlightIndices?.includes(i)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-muted')
                        }
                      >
                        {String(v)}
                      </span>
                    ))}
                    {!a.values.length && '[]'}
                  </div>
                </div>
              ))}
              <dl className="font-mono">
                {Object.entries(step.snapshot.scalars ?? {}).map(([key, value]) => (
                  <div className="flex justify-between border-b py-2 gap-2" key={key}>
                    <dt>{key}</dt>
                    <dd className="break-all font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
