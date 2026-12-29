import { visualize } from '../lib/practice/visual';
import { activitySpec } from '../lib/practice/editorial';
import { translatedSteps } from '../lib/content/translated-steps';
import { getContentRepository } from '../lib/content/content-repository';
import { pool } from '../lib/db';
import { canSync, isLineSyncLanguage } from '../lib/content/language';
import { exercises } from '../lib/practice/exercises';
import { runExercise, simulate } from '../lib/practice/runner';
import type { Language } from '../lib/content/schemas';
import { primers } from '../lib/content/study-path';

async function validate() {
  if (!process.env.DATABASE_URL) throw Error('DATABASE_URL ausente. Catálogo não verificado.');
  const repo = getContentRepository();
  const [problems, concepts, tracks] = await Promise.all([
    repo.getAllProblems(),
    repo.getAllConcepts(),
    repo.getAllStudyTracks(),
  ]);
  const errors: string[] = [];
  if (!problems.length || !tracks.length || !concepts.length) errors.push('Catálogo incompleto.');
  for (const track of tracks)
    for (const slug of track.problemSlugs) {
      if (!problems.some((p) => p.meta.slug === slug)) errors.push(track.slug + ' → ' + slug);
    }
  let visual = 0,
    variants = 0;
  let checked = 0,
    simulated = 0;
  for (const problem of problems) {
    const { slug, prerequisites, examples, access } = problem.meta;
    const main = problem.activities?.find((a) => a.id === 'principal');
    const spec = main ? activitySpec(main) : exercises[slug];
    for (const a of problem.activities ?? []) {
      if (a.id === 'principal') continue;
      if (!a.reference) {
        errors.push(a.id + ' sem solução');
        continue;
      }
      const exercise = activitySpec(a);
      const result = await runExercise(a.reference, exercise, true, 'javascript');
      const steps = await visualize({
        code: a.reference,
        args: exercise.cases[0][0],
        entry: exercise.signature.split('(')[0],
      });
      if (
        result.error ||
        steps.length < 2 ||
        steps.at(-1)?.snapshot.scalars?.Resultado !== String(exercise.cases[0][1])
      )
        errors.push(a.id + ' divergência visual');
      else variants++;
    }
    if (!examples.length || !problem.descriptionHtml.trim())
      errors.push(slug + ' sem enunciado ou exemplos');
    for (const key of prerequisites) {
      const concept = concepts.find((c) => c.meta.slug === key);
      if (!concept || (access === 'free' && concept.meta.access === 'pro' && !primers[key]))
        errors.push(slug + ' → ' + key);
    }
    if (!tracks.some((t) => t.problemSlugs.includes(slug))) errors.push(slug + ' sem trilha');
    for (const kind of ['brute-force', 'optimal'])
      if (!problem.solutions.some((s) => s.meta.kind === kind)) errors.push(slug + ' sem ' + kind);
    for (const sol of problem.solutions) {
      const id = slug + '/' + sol.meta.kind;
      const ts = sol.codeByLanguage.typescript;
      if (!ts || !canSync('typescript', ts, ts, sol.annotations)) {
        errors.push(id + ' sem TypeScript anotado válido');
        continue;
      }
      for (const [key, code] of Object.entries(sol.codeByLanguage)) {
        const lang = key as Language;
        if (!code || !isLineSyncLanguage(lang)) continue;
        const { annotations, lines } = translatedSteps(sol, lang);
        const source = code.split('\n');
        if (!annotations.length || annotations.some((a) => !source[a.line - 1]?.trim()))
          errors.push(id + ' · ' + lang + ' com anotações incompatíveis');
        if (lines && sol.meta.simulatorCode && spec) {
          for (const [args] of spec.cases) {
            const steps = await simulate(sol.meta.simulatorCode, args);
            for (const step of steps)
              if (!source[lines[step.line] - 1]?.trim())
                errors.push(id + ' · ' + lang + ' passo ' + step.line + ' sem destino');
          }
        }
      }

      if (!spec) {
        console.warn(id + ' sem laboratório');
        continue;
      }
      if (sol.meta.simulatorCode) {
        try {
          await simulate(sol.meta.simulatorCode, spec.cases[0][0]);
          simulated++;
        } catch (err) {
          errors.push(id + ' · simulador ' + String(err).slice(0, 160));
        }
      }
      try {
        const steps = sol.meta.simulatorCode
          ? await simulate(sol.meta.simulatorCode, spec.cases[0][0])
          : await visualize({ code: ts, args: spec.cases[0][0], mutate: spec.rule === 'mutate' });
        if (steps.length < 2 || steps.some((s) => !ts.split('\n')[s.line - 1]?.trim()))
          throw Error('linha inválida');
        visual++;
      } catch (e) {
        errors.push(id + ' visual ' + String(e));
      }
      const name = spec.signature.split('(')[0];
      const alias = ts.match(/function\s+(\w+)\s*\(/)?.[1];
      const trie = slug === 'autocomplete-trie' && ts.includes('class AutocompleteSystem');
      if (!alias && !trie) {
        errors.push(id + ' sem adaptador');
        continue;
      }
      const result = await runExercise(
        ts +
          (trie
            ? '\nfunction autocomplete(words, weights, prefix, k){return new AutocompleteSystem(words,weights,k).autocomplete(prefix)}'
            : alias === name
              ? ''
              : '\nconst ' + name + ' = ' + alias),
        spec,
        true,
      );
      if (result.error) errors.push(id + ' · ' + result.error.slice(0, 170));
      else checked++;
    }
  }
  console.log(
    problems.length +
      ' problemas, ' +
      concepts.length +
      ' conceitos, ' +
      tracks.length +
      ' trilhas, ' +
      checked +
      ' soluções aprovadas, ' +
      simulated +
      ' simuladores verificados.',
  );
  console.log({ visual, variants });
  for (const e of errors) console.error(e);
  if (errors.length) process.exitCode = 1;
}
validate()
  .catch((error: unknown) => {
    console.error('Validação incompleta.', error instanceof Error ? error.name : 'Erro');
    process.exitCode = 1;
  })
  .finally(() => pool.end());
