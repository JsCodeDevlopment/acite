'use client';

import { Example, ExecutionTraceStep, LineAnnotation } from '@/lib/content/schemas';
import { HighlightedLine } from '@/lib/content/shiki';
import { useSimulation } from '@/hooks/use-simulation';
import { CodePlayer } from './code-player';
import { DynamicInputForm } from './dynamic-input-form';
import { hasBespokeVisualizer } from './visualizers';

interface Props {
  lineMap?: Record<number,number>;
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
  );
  const isBespoke = hasBespokeVisualizer(props.problemSlug);
  return (
    <div className="flex flex-col">
      {isBespoke && !props.readOnlyExplanationMd && (
        <DynamicInputForm
          onRun={run}
          onReset={reset}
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
        autoPlay={!!trace || props.autoPlay}
      />
    </div>
  );
}
