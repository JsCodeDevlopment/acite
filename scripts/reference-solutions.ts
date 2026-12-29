import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pool } from '../lib/db';
import { activitySpec, readActivities } from '../lib/practice/editorial';
import { runExercise } from '../lib/practice/runner';
import { visualize } from '../lib/practice/visual';
import { drills } from '../lib/practice/drills';
const tree = ts.createSourceFile(
  'drills.ts',
  readFileSync('lib/practice/drills.ts', 'utf8'),
  ts.ScriptTarget.Latest,
  true,
);
const snippets = new Map<string, string>();
function scan(node: ts.Node) {
  if (ts.isArrayLiteralExpression(node) && node.elements.length === 4) {
    const [id, , , fn] = node.elements;
    if (ts.isStringLiteral(id) && ts.isArrowFunction(fn)) {
      const main = ts.isBlock(fn.body)
        ? fn.body.getText(tree)
        : '{return ' + fn.body.getText(tree) + '}';
      snippets.set('pratica-' + id.text, 'function resolver(x) ' + main);
    }
  }
  if (ts.isFunctionDeclaration(node) && node.name) snippets.set(node.name.text, node.getText(tree));
  ts.forEachChild(node, scan);
}
scan(tree);
function reference(id: string) {
  let source = snippets.get(id);
  if (!source) throw Error(id);
  if (source.includes('dist(')) source += '\n' + snippets.get('dist');
  if (source.includes('adj(')) source += '\n' + snippets.get('adj');
  return ts.transpile(source, { target: ts.ScriptTarget.ES2022, removeComments: true }).trim();
}
async function main() {
  const { rows } = await pool.query(
    "select id,version,slug,metadata,body from contents where type='problem' and status='PUBLISHED'",
  );
  let count = 0;
  const updates = [];
  for (const row of rows) {
    const activities = readActivities(row.metadata.activities);
    let changed = false;
    for (const a of activities) {
      if (!drills.some((d) => d.slug === a.id)) continue;
      const code = a.reference || reference(a.id);
      const spec = activitySpec(a);
      const report = await runExercise(code, spec, true, 'javascript');
      if (report.error) throw Error(a.id + ' ' + report.error);
      try {
        const trace = await visualize({ code, args: spec.cases[0][0], entry: 'resolver' });
        if (
          trace.length < 2 ||
          trace.at(-1)?.snapshot.scalars?.Resultado !== String(spec.cases[0][1])
        )
          throw Error('resultado');
      } catch (e) {
        console.error(a.id, String(e));
        continue;
      }
      count++;
      if (!a.reference) {
        a.reference = code;
        changed = true;
      }
    }
    if (changed) updates.push({ ...row, metadata: { ...row.metadata, activities } });
  }
  console.log('Validadas', count);
  if (count !== 100) throw Error('Cobertura incompleta');
  if (!process.argv.includes('--publish')) return;
  const c = await pool.connect();
  try {
    await c.query('begin');
    for (const row of updates) {
      const metadata = JSON.stringify(row.metadata);
      const hash = createHash('sha256')
        .update(row.body + metadata)
        .digest('hex');
      const r = await c.query(
        'update contents set metadata=$1, version=version+1,"updatedAt"=now(),"contentHash"=$2 where id=$3 and version=$4',
        [metadata, hash, row.id, row.version],
      );
      if (!r.rowCount) throw Error('Edição simultânea');
    }
    await c.query('commit');
    console.log('Atualizados', updates.length);
  } catch (e) {
    await c.query('rollback');
    throw e;
  } finally {
    c.release();
  }
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
