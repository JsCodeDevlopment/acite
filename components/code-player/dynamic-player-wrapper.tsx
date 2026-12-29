'use client';

import { useEffect, useEffectEvent } from 'react';
import type { Demo } from '@/lib/practice/visual';
import { Example, ExecutionTraceStep, LineAnnotation } from '@/lib/content/schemas';
import { HighlightedLine } from '@/lib/content/shiki';
import { useSimulation } from '@/hooks/use-simulation';
import { CodePlayer } from './code-player';
import { DynamicInputForm } from './dynamic-input-form';
import { hasBespokeVisualizer } from './visualizers';

interface Props {
  demo?: Demo;
  lineMap?: Record<number, number>;
  lines: HighlightedLine[];
  annotations: LineAnnotation[];
  conceptTitles: Record<string, string>;
  readOnlyExplanationMd?: string;
  executionTrace: ExecutionTraceStep[];
  problemSlug: string;
  solutionSlug: string;
  autoPlay?: boolean;
  simulatorCode?: string;
  examples?: Example[];
}

export function DynamicPlayerWrapper(props: Props) {
  const { trace, run, reset, message } = useSimulation(
    props.problemSlug,
    props.solutionSlug,
    props.simulatorCode,
    props.lineMap,
    props.demo,
  );
  const startExample = useEffectEvent(() => {
    if (props.demo) run(...props.demo.args);
  });
  useEffect(() => {
    startExample();
  }, [props.demo]);
  const isBespoke = hasBespokeVisualizer(props.problemSlug);
  return (
    <div className="flex flex-col">
      {isBespoke && !props.readOnlyExplanationMd && (
        <DynamicInputForm
          onRun={run}
          onReset={() => {
            reset();
            if (props.demo) run(...props.demo.args);
          }}
          problemSlug={props.problemSlug}
          examples={props.examples}
        />
      )}

      {message && (
        <p role="status" className="p-4 text-sm">
          {message}
        </p>
      )}
      <CodePlayer
        {...props}
        executionTrace={trace || props.executionTrace}
        autoPlay={props.autoPlay}
      />
    </div>
  );
}
