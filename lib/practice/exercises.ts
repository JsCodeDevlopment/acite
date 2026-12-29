export type Case = [unknown[], unknown];
export type Exercise = {
  signature: string;
  cases: Case[];
  hint: string;
  production: string;
  rule?: 'unordered' | 'mutate' | 'groups';
};
const exercise = (
  signature: string,
  hint: string,
  production: string,
  cases: Case[],
  rule?: Exercise['rule'],
): Exercise => ({ signature, hint, production, cases, rule });

// O último caso fica reservado para revisão. Casos locais não são um exame certificado.
export const exercises: Record<string, Exercise> = {
  'two-sum': exercise(
    'twoSum(nums: number[], target: number): number[]',
    'Procure o complemento antes de guardar o índice atual. Retorne dois índices distintos.',
    'Se os dados já chegam ordenados, como evitar o mapa sem perder os índices?',
    [
      [
        [[3, 3], 6],
        [0, 1],
      ],
      [
        [[2, 7, 11, 15], 9],
        [0, 1],
      ],
      [
        [[-4, 8, 0, 7], 3],
        [0, 3],
      ],
      [
        [[0, 4, 3, 0], 0],
        [0, 3],
      ],
      [
        [[5, 1, 8, 2], 9],
        [1, 2],
      ],
    ],
    'unordered',
  ),
  'top-k-streams-heap': exercise(
    'topKFrequent(events: number[], k: number): number[]',
    'Conte frequências antes de selecionar os k IDs. Um heap mínimo mantém na raiz o candidato mais fraco.',
    'O heap ocupa O(k), mas o mapa cresce com os IDs distintos. Como expirar os eventos de uma janela de cinco minutos?',
    [
      [
        [[1, 1, 1, 2, 2, 3], 2],
        [1, 2],
      ],
      [[[4], 1], [4]],
      [
        [[-1, 9, -1, 3, 3, 3], 2],
        [-1, 3],
      ],
      [[[7, 2, 7, 5], 1], [7]],
      [
        [[0, 0, 2, 2, 2, 4], 2],
        [2, 0],
      ],
    ],
    'unordered',
  ),
  'contains-duplicate': exercise(
    'containsDuplicate(nums: number[]): boolean',
    'Registre os valores já vistos em um Set.',
    'Como detectar eventos repetidos sem manter todo o histórico?',
    [
      [[[1, 2, 1]], true],
      [[[1, 2]], false],
      [[[0]], false],
      [[[-3, 0, -3]], true],
    ],
  ),
  'valid-anagram': exercise(
    'isAnagram(s: string, t: string): boolean',
    'Compare a frequência de cada letra.',
    'Como tratar acentos e formas Unicode equivalentes?',
    [
      [['aba', 'baa'], true],
      [['a', 'aa'], false],
      [['abb', 'baa'], false],
      [['roma', 'amor'], true],
    ],
  ),
  'valid-palindrome': exercise(
    'isPalindrome(s: string): boolean',
    'Ignore pontuação e diferenças entre maiúsculas e minúsculas.',
    'Como processar um texto que não cabe na memória?',
    [
      [['A, b!a'], true],
      [['ab'], false],
      [['0P'], false],
      [['  '], true],
    ],
  ),
  'move-zeroes': exercise(
    'moveZeroes(nums: number[]): void',
    'Mantenha um índice de escrita e preserve a ordem dos valores não nulos.',
    'Como compactar um buffer sem alocar outro?',
    [
      [[[0, 1, 0, 3]], [1, 3, 0, 0]],
      [[[0]], [0]],
      [[[1, -1]], [1, -1]],
      [[[0, 0, 8]], [8, 0, 0]],
    ],
    'mutate',
  ),
  'merge-sorted-array': exercise(
    'merge(nums1: number[], m: number, nums2: number[], n: number): void',
    'Preencha nums1 da direita para a esquerda.',
    'Como mesclar dois arquivos ordenados maiores que a RAM?',
    [
      [
        [[1, 3, 0], 2, [2], 1],
        [1, 2, 3],
      ],
      [[[0], 0, [4], 1], [4]],
      [[[1], 1, [], 0], [1]],
      [
        [[-1, 0, 0], 1, [-3, 2], 2],
        [-3, -1, 2],
      ],
    ],
    'mutate',
  ),
  'intersection-of-two-arrays-ii': exercise(
    'intersect(nums1: number[], nums2: number[]): number[]',
    'A cada encontro consuma uma ocorrência.',
    'Qual entrada indexar se os tamanhos forem muito diferentes?',
    [
      [
        [
          [1, 2, 2],
          [2, 2],
        ],
        [2, 2],
      ],
      [[[1], [2]], []],
      [[[2, 2], [2]], [2]],
      [
        [
          [3, 1, 3],
          [1, 3, 1],
        ],
        [1, 3],
      ],
    ],
    'unordered',
  ),
  'squares-of-a-sorted-array': exercise(
    'sortedSquares(nums: number[]): number[]',
    'O maior valor absoluto está em uma das pontas.',
    'Como manter o resultado ordenado sem nova ordenação?',
    [
      [[[-3, 0, 2]], [0, 4, 9]],
      [[[-7, -2]], [4, 49]],
      [[[2]], [4]],
      [[[-1, 1, 2]], [1, 1, 4]],
    ],
  ),
  'maximum-subarray': exercise(
    'maxSubArray(nums: number[]): number',
    'Decida entre estender o segmento e começar no valor atual.',
    'Como devolver também os limites do melhor intervalo de receita?',
    [
      [[[-2, 1, 3, -1]], 4],
      [[[-8, -2]], -2],
      [[[0]], 0],
      [[[4, -1, 2, -7]], 5],
    ],
  ),
  'best-time-to-buy-and-sell-stock': exercise(
    'maxProfit(prices: number[]): number',
    'Guarde o menor preço anterior a cada venda.',
    'Como adaptar o cálculo para dados em fluxo?',
    [
      [[[7, 1, 5, 3, 6, 4]], 5],
      [[[8, 2]], 0],
      [[[5]], 0],
      [[[1, 4, 2, 8]], 7],
    ],
  ),
  '3sum': exercise(
    'threeSum(nums: number[]): number[][]',
    'Fixe um valor e use dois ponteiros nos restantes. Evite trios repetidos.',
    'Como limitar a memória quando o conjunto de respostas é enorme?',
    [
      [
        [[-1, 0, 1, 2, -1, -4]],
        [
          [-1, -1, 2],
          [-1, 0, 1],
        ],
      ],
      [[[0, 0, 0, 0]], [[0, 0, 0]]],
      [[[1, 2, 3]], []],
      [[[-2, 1, 1]], [[-2, 1, 1]]],
    ],
    'groups',
  ),
  'daily-temperatures': exercise(
    'dailyTemperatures(temperatures: number[]): number[]',
    'Empilhe índices cujas respostas ainda estão em aberto.',
    'Em um fluxo ao vivo, quando é possível emitir uma resposta definitiva?',
    [
      [[[70, 71, 69]], [1, 0, 0]],
      [[[60, 60, 61]], [2, 1, 0]],
      [[[90]], [0]],
      [[[75, 72, 76]], [2, 1, 0]],
    ],
  ),
  'group-anagrams': exercise(
    'groupAnagrams(strs: string[]): string[][]',
    'Agrupe palavras por uma assinatura de letras.',
    'Quando um vetor de contagens é mais econômico que ordenar cada palavra?',
    [
      [[['ab', 'ba', 'x']], [['ab', 'ba'], ['x']]],
      [[['']], [['']]],
      [[['a', 'a']], [['a', 'a']]],
      [[['tea', 'ate', 'b']], [['ate', 'tea'], ['b']]],
    ],
    'groups',
  ),
  'longest-substring-without-repeating': exercise(
    'lengthOfLongestSubstring(s: string): number',
    'A borda esquerda da janela nunca deve retroceder.',
    'Como definir um caractere quando a entrada inclui emojis?',
    [
      [['abba'], 2],
      [[''], 0],
      [['aaaa'], 1],
      [['pwwkew'], 3],
    ],
  ),
  'minimum-window-substring': exercise(
    'minWindow(s: string, t: string): string',
    'Conte também letras repetidas no alvo. Encolha a janela enquanto ela for válida.',
    'Como reduzir cópias de texto na busca em documentos?',
    [
      [['ADOBECODEBANC', 'ABC'], 'BANC'],
      [['a', 'aa'], ''],
      [['aa', 'aa'], 'aa'],
      [['abc', 'c'], 'c'],
    ],
  ),
  'subarray-sum-equals-k': exercise(
    'subarraySum(nums: number[], k: number): number',
    'Comece com uma ocorrência de soma zero e conte prefixos anteriores iguais à soma atual menos k.',
    'Por que uma janela que só encolhe ao ultrapassar o alvo falha com estornos negativos?',
    [
      [[[1, 1, 1], 2], 2],
      [[[0, 0, 0], 0], 6],
      [[[1, -1, 0], 0], 3],
      [[[-2, 4, -2], 2], 2],
    ],
  ),
  'trapping-rain-water': exercise(
    'trap(height: number[]): number',
    'O limite de cada posição é a menor das duas barreiras máximas.',
    'Se os dados chegam em blocos, que informação precisa atravessar as fronteiras?',
    [
      [[[2, 0, 2]], 2],
      [[[0, 1, 2]], 0],
      [[[3, 1, 0, 2]], 3],
      [[[4, 2, 0, 3, 2, 5]], 9],
    ],
  ),
  'autocomplete-trie': exercise(
    'autocomplete(words: string[], weights: number[], prefix: string, k: number): string[]',
    'Filtre pelo prefixo e devolva até k palavras em ordem decrescente de peso.',
    'Como atualizar sugestões em cache após uma mudança de peso?',
    [
      [
        [['casa', 'cao', 'rua'], [2, 3, 8], 'ca', 2],
        ['cao', 'casa'],
      ],
      [[['sol'], [1], 'x', 1], []],
      [[['a', 'ab'], [1, 2], 'a', 1], ['ab']],
      [
        [['abc', 'abd'], [3, 1], 'ab', 2],
        ['abc', 'abd'],
      ],
    ],
  ),
  'cidade-inteligente-dijkstra': exercise(
    'menorTempoHospital(n: number, roads: number[][], start: number, hospital: number): number',
    'Registre as duas direções de cada via. Extraia o vértice de menor distância conhecida.',
    'O que muda se o peso de cada estrada variar ao longo do dia?',
    [
      [
        [
          4,
          [
            [0, 1, 4],
            [0, 2, 1],
            [1, 2, 2],
            [1, 3, 1],
            [2, 3, 5],
          ],
          0,
          3,
        ],
        4,
      ],
      [[2, [[0, 1, 10]], 1, 0], 10],
      [
        [
          3,
          [
            [0, 1, 3],
            [1, 2, 4],
          ],
          0,
          2,
        ],
        7,
      ],
      [
        [
          3,
          [
            [0, 1, 1],
            [0, 2, 7],
            [1, 2, 2],
          ],
          2,
          0,
        ],
        3,
      ],
    ],
  ),
};
