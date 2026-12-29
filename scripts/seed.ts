import { db } from '../lib/db';
import { contents } from '../lib/db/schema';

async function main() {
  console.log('Seeding database for CI...');

  try {
    // Seed Changelog
    await db.insert(contents).values({
      slug: 'changelog',
      type: 'changelog',
      title: 'Novidades',
      body: '## 2026-05-04\n\n- Lançamento oficial da plataforma Algoria!',
      status: 'PUBLISHED',
    }).onConflictDoNothing();

    if (process.env.ACITE_CI_FIXTURES === '1' && process.env.CI === 'true') {
      const slug = 'contains-duplicate';
      const solutions = ['brute-force', 'optimal'].map((kind, index) => ({
        meta: { slug: kind, name: kind, kind, language: 'typescript' },
        annotations: [{ line: 1, level1: 'Entrada', level2: 'Entrada', level3: 'Entrada' }],
        codeByLanguage: { typescript: index
          ? 'function containsDuplicate(a:number[]){return new Set(a).size !== a.length}'
          : 'function containsDuplicate(a:number[]){return a.some((x,i)=>a.indexOf(x)!==i)}' },
      }));
      await db.insert(contents).values([
        {type:'problem', slug, title:'Duplicatas', body:'Detecte valores repetidos.', status:'PUBLISHED',
          metadata:{solutions,examples:[{input:'[1,1]',output:'true'}],prerequisites:['big-o']}},
        {type:'concept', slug:'big-o', title:'Big O', body:'Complexidade', status:'PUBLISHED', metadata:{}},
        {type:'track', slug:'intro', title:'Introdução', status:'PUBLISHED',
          metadata:{slug:'intro',title:'Introdução',summary:'Fundamentos',problemSlugs:[slug]}},
      ]).onConflictDoNothing();
    }
    console.log('Seed completed successfully.');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

main();
