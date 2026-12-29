import type { Example } from './schemas';
import type { StudyTrackFile } from './track-schema';

export const systemsTrack: StudyTrackFile = {
  slug: 'algoritmos-em-producao',
  title: 'Algoritmos em produção',
  summary:
    'Da contagem de eventos à seleção de rotas. Pratique somas prefixadas, heaps, tries e grafos com restrições reais de memória e latência.',
  problemSlugs: [
    'subarray-sum-equals-k',
    'top-k-streams-heap',
    'autocomplete-trie',
    'cidade-inteligente-dijkstra',
  ],
};

export const primers: Record<string, string> = {
  'hash-tables':
    'Uma tabela hash associa uma chave a um valor. Em [3, 3], para obter 6, procure o complemento 3 antes de guardar o índice atual. Assim o segundo 3 encontra o primeiro sem reutilizar a mesma posição. A consulta custa O(1) em média. O que mudaria se você precisasse contar repetições?',
  'two-pointers':
    'Use dois índices para delimitar uma região. Em [1, 4, 6, 8], busque a soma 10. Como 1 + 8 é pequeno, descarte 1. Como 4 + 8 é grande, descarte 8. Restam 4 e 6. A ordem justifica cada descarte. Por que isso falha em [6, 1, 4]?',
  'graphs-intro-traversals':
    'Uma lista de adjacência armazena os vizinhos de cada vértice. Para uma via de mão dupla, registre as duas direções. Em grafos esparsos, isso ocupa O(V + E), contra O(V²) de uma matriz.',
};

export function prerequisites(ids: string[]) {
  return [
    ...new Set(
      ids.map((id) =>
        id === 'trie'
          ? 'trie-prefix-tree'
          : id === 'graph-representation'
            ? 'graphs-intro-traversals'
            : id,
      ),
    ),
  ];
}

// Correções limitadas aos exemplos legados. Novas edições têm precedência.
export function studyExamples(slug: string, examples: Example[]): Example[] {
  if (!examples.length) {
    if (slug === 'move-zeroes') return [{ input: 'nums = [0,1,0,3,12]', output: '[1,3,12,0,0]' }];
    if (slug === 'merge-sorted-array')
      return [{ input: 'nums1 = [1,3,0], m = 2, nums2 = [2], n = 1', output: '[1,2,3]' }];
    if (slug === 'intersection-of-two-arrays-ii')
      return [{ input: 'nums1 = [1,2,2], nums2 = [2,2]', output: '[2,2]' }];
  }
  return examples.map((e) => {
    if (
      slug === 'two-sum' &&
      e.input === 'nums = [2, 7, 11, 15], target = 17' &&
      e.output === '[0, 1]'
    )
      return { ...e, input: e.input.replace('17', '9') };
    if (
      slug === 'valid-palindrome' &&
      e.input.trim() === 's = "A man, a plan..."' &&
      e.output === 'true'
    )
      return { ...e, input: 's = "A man, a plan, a canal: Panama"' };
    if (
      slug === 'cidade-inteligente-dijkstra' &&
      e.input ===
        'n = 4, roads = [[0,1,4],[0,2,1],[1,2,2],[1,3,1],[2,3,5]], start = 0, hospital = 3' &&
      e.output === '5'
    )
      return {
        ...e,
        output: '4',
        explanation: 'Vias de mão dupla. O percurso 0 → 2 → 1 → 3 custa 1 + 2 + 1 = 4.',
      };
    return e;
  });
}
