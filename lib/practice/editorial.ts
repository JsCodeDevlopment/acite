import { z } from 'zod';
import type { Exercise } from './exercises';
const cases = z.array(z.tuple([z.array(z.unknown()), z.unknown()])).min(2);
const entry = z
  .object({
    id: z.string().regex(/^(principal|pratica-[a-z0-9-]+)$/),
    title: z.string().trim().min(1),
    body: z.string(),
    signature: z.string().regex(/^[a-zA-Z_$][\w$]*\([^()]*\)(: *[a-zA-Z]+(\[\])*)?$/),
    hint: z.string().trim().min(1),
    production: z.string(),
    rule: z.enum(['unordered', 'mutate', 'groups']).optional(),
    tests: z.string(),
    reference:z.string().max(16000).optional(),
  })
  .superRefine((item, ctx) => {
    if (item.id !== 'principal' && !item.body.trim())
      ctx.addIssue({ code: 'custom', message: 'Escreva o enunciado em Markdown.' });
    try {
      cases.parse(JSON.parse(item.tests));
    } catch {
      ctx.addIssue({
        code: 'custom',
        message: 'Use pelo menos dois testes JSON no formato [[argumentos, resposta], …].',
      });
    }
  });
const entries = z
  .array(entry)
  .refine(
    (items) => new Set(items.map((i) => i.id)).size === items.length,
    'Identificadores repetidos.',
  );
export type Activity = z.infer<typeof entry>;
export function activityError(input: unknown) {
  if (input === undefined) return;
  const result = entries.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    return (
      'Exercícios · ' +
      (typeof issue.path[0] === 'number' ? Number(issue.path[0]) + 1 + ' · ' : '') +
      issue.path.slice(1).join('.') +
      ' ' +
      issue.message
    );
  }
}
export function readActivities(input: unknown) {
  return entries.safeParse(input).data ?? [];
}
export function activitySpec({ signature, tests, hint, production, rule }: Activity): Exercise {
  return { signature, cases: cases.parse(JSON.parse(tests)), hint, production, rule };
}
export function activityFromSpec(
  id: string,
  title: string,
  body: string,
  spec: Exercise,
): Activity {
  const { cases, ...rest } = spec;
  return { id, title, body, ...rest, tests: JSON.stringify(cases) };
}
