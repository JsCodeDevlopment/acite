import { ExecutionTraceFileSchema } from '../content/schemas';
import variant from '@jitl/quickjs-wasmfile-release-sync';
import {
  newVariant,
  newQuickJSWASMModuleFromVariant,
  shouldInterruptAfterDeadline,
} from 'quickjs-emscripten-core';
import { transform } from 'sucrase';
import type { Exercise } from './exercises';

export type Report = { passed: number; total: number; error?: string };
// Keep the binary out of the JS minifier. Node uses the package's adjacent WASM file.
const engine = newQuickJSWASMModuleFromVariant(
  typeof self === 'undefined'
    ? variant
    : newVariant(variant, { wasmLocation: new URL('/quickjs-0.32.0.wasm', self.location.origin).href }),
);
function canonical(value: unknown, rule: Exercise['rule']): string {
  if (Array.isArray(value) && rule === 'groups')
    return JSON.stringify(value.map((group) => canonical(group, 'unordered')).sort());
  if (Array.isArray(value) && rule === 'unordered')
    return JSON.stringify(value.map((item) => JSON.stringify(item)).sort());
  return JSON.stringify(value);
}

export async function runExercise(
  code: string,
  exercise: Exercise,
  review = false,
  language: 'typescript' | 'javascript' = 'typescript',
): Promise<Report> {
  const tests = review ? exercise.cases : exercise.cases.slice(0, -1);
  const report: Report = { passed: 0, total: tests.length };
  try {
    if (code.length > 16000) throw Error('Limite de 16 mil caracteres.');
    const js =
      language === 'javascript'
        ? code
        : transform(code, { transforms: ['typescript'], disableESTransforms: true }).code;
    const name = exercise.signature.split('(')[0];
    const vm = await engine;
    for (const [args, expected] of tests) {
      // Uma VM nova por caso. Não injete funções, objetos ou credenciais do navegador.
      const result = vm.evalCode(
        js +
          '\n;(()=>{const input=' +
          JSON.stringify(args) +
          ';const answer=' +
          name +
          '(...input);return JSON.stringify(' +
          (exercise.rule === 'mutate' ? 'input[0]' : 'answer') +
          ')})()',
        {
          memoryLimitBytes: 8 * 1024 * 1024,
          shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 350),
        },
      );
      const value = typeof result === 'string' ? JSON.parse(result) : undefined;
      if (canonical(value, exercise.rule) !== canonical(expected, exercise.rule)) {
        report.error =
          'Entrada ' +
          JSON.stringify(args) +
          ' · Esperado ' +
          JSON.stringify(expected) +
          ' · Recebido ' +
          String(result).slice(0, 200);
        break;
      }
      report.passed++;
    }
  } catch (e) {
    report.error = String(e instanceof Error ? e.message : e).slice(0, 260) || 'Falha na execução';
  }
  return report;
}

export async function simulate(source: string, args: unknown[]) {
  const vm = await engine;
  const json = vm.evalCode(
    'const simulate=' + source + '\n;JSON.stringify(simulate(...' + JSON.stringify(args) + '))',
    {
      memoryLimitBytes: 16 * 1024 * 1024,
      shouldInterrupt: shouldInterruptAfterDeadline(Date.now() + 600),
    },
  );
  if (typeof json !== 'string' || json.length > 2000000) throw Error('Simulação muito grande');
  return ExecutionTraceFileSchema.parse({
    steps: JSON.parse(json, (key, value: unknown) => {
      if (key === 'scalars' && value && typeof value === 'object')
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, String(v)]));
      return value;
    }),
  }).steps;
}
