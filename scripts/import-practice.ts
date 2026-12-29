import { createHash, randomUUID } from 'node:crypto';
import { pool } from '../lib/db';
import { catalog, checkCatalog, track } from './practice-catalog';
import { additions } from './practice-problems';
const commit = process.argv.includes('--publish');
const hash = (body: string, metadata: unknown) =>
  createHash('sha256')
    .update(body + JSON.stringify(metadata))
    .digest('hex');
async function main() {
  await checkCatalog();
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const admins = await c.query('SELECT id FROM "user" WHERE role=\'ADMIN\'');
    if (admins.rowCount !== 1) throw Error('Confirme a autoria antes de importar');
    const author = admins.rows[0].id;
    const rows = await c.query(
      "SELECT id,slug,metadata,body FROM contents WHERE type='problem' AND status='PUBLISHED' FOR UPDATE",
    );
    const existing = new Map(rows.rows.map((r) => [r.slug, r]));
    let linked = 0,
      created = 0;
    for (const [slug, activities] of catalog) {
      const row = existing.get(slug);
      if (!row) {
        if (!additions.some((a) => a.slug === slug)) throw Error('Ausente ' + slug);
        continue;
      }
      if (row.metadata.activities !== undefined) continue;
      if (additions.some((a) => a.slug === slug)) throw Error('Slug já utilizado ' + slug);
      const metadata = { ...row.metadata, activities };
      await c.query(
        'UPDATE contents SET metadata=$1,version=version+1,"updatedAt"=now(),"updatedBy"=$2,"contentHash"=$3 WHERE id=$4',
        [JSON.stringify(metadata), author, hash(row.body, metadata), row.id],
      );
      linked++;
    }
    async function insert(
      type: string,
      slug: string,
      title: string,
      body: string,
      metadata: unknown,
    ) {
      const id = randomUUID();
      await c.query(
        `INSERT INTO contents (id,slug,title,body,metadata,type,status,access,"publishedAt","contentHash","updatedBy","authorId") VALUES ($1,$2,$3,$4,$5,$6,'PUBLISHED',$7,now(),$8,$9,$9)`,
        [
          id,
          slug,
          title,
          body,
          JSON.stringify(metadata),
          type,
          type === 'problem' ? 'pro' : 'free',
          hash(body, metadata),
          author,
        ],
      );
      if (type === 'problem')
        await c.query(
          `INSERT INTO pricing_inventory (id,"contentId","pricingCategory") VALUES ($1,$2,'Problemas Hero')`,
          [randomUUID(), id],
        );
    }
    for (const [i, p] of additions.entries()) {
      if (existing.has(p.slug)) continue;
      await insert('problem', p.slug, p.title, p.body, {
        ...p.metadata,
        recommendedOrder: 21 + i,
        activities: catalog.get(p.slug),
      });
      created++;
    }
    if (created) await insert('track', track.slug, track.title, track.summary, track);
    const { rows: counts } = await c.query(
      `SELECT count(*) as total,count(distinct a->>'id') as unique_ids FROM contents CROSS JOIN LATERAL json_array_elements(metadata->'activities') a WHERE type='problem' and status='PUBLISHED' and a->>'id' like 'pratica-%'`,
    );
    if (+counts[0].total !== 100 || +counts[0].unique_ids !== 100)
      throw Error('Catálogo alterado. Verifique antes de prosseguir.');
    await c.query(commit ? 'COMMIT' : 'ROLLBACK');
    console.log({ commit, linked, created, ...counts[0] });
  } catch (e) {
    await c.query('ROLLBACK');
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
