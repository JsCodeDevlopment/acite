import type { Demo } from '@/lib/practice/visual';
import { useEffect, useRef, useState } from 'react';
import type { ExecutionTraceStep } from '@/lib/content/schemas';
import { getSimulator } from '@/lib/simulators';

export function useSimulation(
  problemSlug: string,
  solutionSlug: string,
  source?: string,
  lineMap?: Record<number, number>,
  demo?: Demo,
) {
  const [trace, setTrace] = useState<ExecutionTraceStep[]>();
  const [message, notify] = useState('');
  const cancel = useRef<() => void>(() => {});
  useEffect(() => () => cancel.current(), []);
  function reset() {
    cancel.current();
    setTrace(undefined);
    notify('');
  }
  function run(...args: unknown[]) {
    reset();
    function fail() {
      cancel.current();
      notify('Simulação interrompida. Confira a entrada ou tente uma amostra menor.');
    }
    if (!source && !demo) {
      const legacy = getSimulator(problemSlug, solutionSlug);
      if (legacy) setTrace(legacy(...args));
      else fail();
      return;
    }
    try {
      notify('Gerando passos…');
      const worker = new Worker(new URL('../lib/practice/simulator.worker.ts', import.meta.url), {
        type: 'module',
      });
      const timer = setTimeout(fail, 15000);
      cancel.current = () => {
        clearTimeout(timer);
        worker.terminate();
      };
      worker.onerror = fail;
      worker.onmessage = ({ data }: { data: ExecutionTraceStep[] | null }) => {
        if (!data?.length) {
          fail();
          return;
        }
        cancel.current();
        notify('');
        setTrace(
          lineMap
            ? data.flatMap((step) =>
                lineMap[step.line] ? [{ ...step, line: lineMap[step.line] }] : [],
              )
            : data,
        );
      };
      worker.postMessage({ source, args, demo });
    } catch {
      fail();
    }
  }
  return { trace, message, run, reset };
}
