import { drills, drillSpec } from '../lib/practice/drills';
import { exercises } from '../lib/practice/exercises';
import { activityError, activityFromSpec, type Activity } from '../lib/practice/editorial';
import { additions } from './practice-problems';
import { runExercise } from '../lib/practice/runner';
import { activitySpec } from '../lib/practice/editorial';
const binary = 'primeira-versao-invalida',
  queue = 'fila-atendimento',
  tree = 'arvore-maior-nivel',
  dp = 'custo-do-salto',
  bits = 'permissoes-alteradas',
  greedy = 'troco-minimo';
const duplicates = 'contains-duplicate',
  two = 'two-sum',
  prefix = 'subarray-sum-equals-k',
  max = 'maximum-subarray',
  windowed = 'longest-substring-without-repeating',
  minimum = 'minimum-window-substring',
  stock = 'best-time-to-buy-and-sell-stock',
  heap = 'top-k-streams-heap',
  stack = 'daily-temperatures';
const repeat = (slug: string) => Array<string>(10).fill(slug);
const parents = [
  [max, max, max, stack, stock, prefix, 'merge-sorted-array', prefix, max, duplicates],
  [
    duplicates,
    duplicates,
    'valid-anagram',
    'valid-anagram',
    heap,
    two,
    two,
    duplicates,
    heap,
    duplicates,
  ],
  repeat(binary),
  [minimum, minimum, minimum, windowed, windowed, windowed, windowed, minimum, minimum, minimum],
  [stack, queue, stack, queue, stack, queue, queue, heap, queue, queue],
  repeat(tree),
  repeat('cidade-inteligente-dijkstra'),
  [dp, dp, dp, dp, dp, dp, dp, dp, dp, dp],
  [greedy, greedy, stock, greedy, greedy, greedy, heap, greedy, greedy, greedy],
  repeat(bits),
];
export const catalog = new Map<string, Activity[]>();
for (const [slug, spec] of Object.entries(exercises))
  catalog.set(slug, [activityFromSpec('principal', 'Problema principal', '', spec)]);
for (const p of additions) catalog.set(p.slug, p.metadata.activities.slice());
for (const d of drills) {
  const parent = parents[d.index][d.order];
  const items = catalog.get(parent);
  if (!items) throw Error('Problema ausente ' + parent);
  const title = [
    'Soma dos positivos|Primeiro negativo|Amplitude|Picos locais|Novos recordes|Índice de equilíbrio|Inversões|Saldo mínimo|Produtos sem o próprio índice|Menor positivo ausente',
    'IDs distintos|Eventos excedentes|IDs únicos|Primeiro ID único|Maior frequência|Pares iguais|Pares opostos|Distância entre repetições|Maioria absoluta|Inteiros consecutivos',
    'Limite inferior|Limite superior|Multiplicidade|Intervalo fechado|Predecessor|Vizinho mais próximo|Índice h|Par com soma 4|Primeiro positivo|Mediana inferior',
    'Soma de três|Janela mínima|Orçamento limitado|Dois valores distintos|Bloco uniforme|Trecho crescente|Trios distintos|Soma dos máximos|Menor amplitude|Contagem de janelas',
    'Topo da pilha|Frente da fila|Retiradas inválidas|Pico de ocupação|Saídas LIFO|Saídas FIFO|Capacidade limitada|Fila de prioridade|Fila esvaziada|Ocupação acumulada',
    'Altura|Soma das folhas|Nós internos|Filhos esquerdos|Último nível|Ramo esquerdo|Heap válido|Melhor caminho|Irmãos iguais|Simetria',
    'Grau do vértice 0|Vértices isolados|Grau máximo|Vizinhos comuns|Alcance|Menor número de saltos|Componentes conexos|Triângulos|Grafo bipartido|Diâmetro',
    'Casas não vizinhas|Subindo a escada|Custo da escada|Subsequência crescente|Moedas|Subconjuntos|Mochila|Partição|Saltos mínimos|Palíndromo por exclusão',
    'Orçamento de compras|Barcos|Lucros acumulados|Espera mínima|Ajustes unitários|Custo da mediana|União de cordas|Alcance do último índice|Metade da soma|Perímetro máximo',
    'União de máscaras|Bits comuns|Paridade ímpar|Potências de dois|Bits ativos|Bit de posição 2|Complemento|XOR máximo|Pares disjuntos|Bits que variam',
  ][d.index].split('|')[d.order];
  const spec = drillSpec(d);
  spec.production = [
    'Que informação precisa guardar se os valores chegarem um a um?',
    'Quanto espaço a solução usa se todos os IDs forem diferentes?',
    'Quais limites da busca mudam quando há valores repetidos?',
    'Sua estratégia continuaria correta se a lista permitisse valores negativos?',
    'O que acontece com o tempo de processamento ao remover o primeiro elemento de um vetor longo?',
    'Quais índices deixariam de representar filhos válidos em uma árvore esparsa?',
    'Qual seria o custo com V vértices e E arestas em listas de adjacência?',
    'Quais estados anteriores precisam ficar em memória para calcular o próximo?',
    'Dê um exemplo em que uma decisão local aparentemente boa piora o resultado final.',
    'Como mudaria o cálculo se a máscara tivesse 64 bits em JavaScript?',
  ][d.index];
  items.push(
    activityFromSpec(d.slug, title, '**' + d.topic + '**\n\n' + d.context + '\n\n' + d.goal, spec),
  );
}
export const track = {
  slug: 'estruturas-em-pratica',
  title: 'Estruturas em prática',
  summary:
    'Encontre fronteiras em dados ordenados, processe filas e árvores e compare estratégias para minimizar custos e detectar mudanças.',
  problemSlugs: additions.map((p) => p.slug),
};
export async function checkCatalog() {
  const ids = new Set<string>();
  for (const [slug, items] of catalog) {
    const err = activityError(items);
    if (err) throw Error(slug + ' ' + err);
    for (const a of items.slice(1)) {
      if (ids.has(a.id)) throw Error(a.id);
      ids.add(a.id);
    }
  }
  if (ids.size !== 100) throw Error('Total incorreto');
  for (const p of additions) {
    const spec = activitySpec(p.metadata.activities[0]);
    for (const solution of p.metadata.solutions) {
      for (const lang of ['typescript', 'javascript'] as const) {
        const result = await runExercise(solution.codeByLanguage[lang], spec, true, lang);
        if (result.error) throw Error(p.slug + ' ' + result.error);
      }
    }
  }
}
