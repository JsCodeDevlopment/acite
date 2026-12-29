import type { Exercise } from './exercises';
type Task = [slug: string, goal: string, hint: string, solve: (x: number[]) => number];
type Unit = [name: string, description: string, inputs: number[][], tasks: Task[]];
const values = [
  [3, -1, 3, 0, 2],
  [],
  [-4],
  [-1, -2, -3],
  [2, 2, 2, 2],
  [1, -1, 0, 0],
  [0, 1, 2, 1, -2, 5],
];
const sorted = [[-3, -1, 0, 2, 2, 5], [], [2], [0, 0, 0], [3, 5, 8], [1, 2, 3, 3, 4]];
const series = [
  [2, 1, 4, 3, 5],
  [0],
  [1, 1, 1],
  [5, 4, 3, 2, 1],
  [3, 1, 2, 2, 6],
  [1, 0, 2],
  [0, 2, 0, 3],
];
const units: Unit[] = [
  [
    'Vetores',
    'Inteiros em ordem de chegada. Índices começam em zero.',
    values,
    [
      [
        'soma-positiva',
        'Some somente os valores positivos.',
        'Comece com soma zero.',
        (x) => x.reduce((s, v) => s + Math.max(v, 0), 0),
      ],
      [
        'primeiro-negativo',
        'Retorne o índice do primeiro valor negativo ou −1 se não houver.',
        'Pare na primeira ocorrência.',
        (x) => x.findIndex((v) => v < 0),
      ],
      [
        'amplitude',
        'Calcule máximo menos mínimo. Para o vetor vazio, devolva 0.',
        'Mantenha dois extremos.',
        (x) => (x.length ? Math.max(...x) - Math.min(...x) : 0),
      ],
      [
        'picos',
        'Conte posições internas maiores que ambos os vizinhos.',
        'Exclua as pontas.',
        (x) => x.filter((v, i) => v > x[i - 1] && v > x[i + 1]).length,
      ],
      [
        'recordes',
        'Conte os recordes estritos de valor. O primeiro elemento conta.',
        'Compare com o maior prefixo já visto.',
        (x) => x.filter((v, i) => v > Math.max(...x.slice(0, i))).length,
      ],
      [
        'equilibrio',
        'Ache o primeiro índice com soma à esquerda igual à da direita, ou −1. Exclua o elemento central.',
        'Calcule o total antes de percorrer.',
        (x) =>
          x.findIndex(
            (v, i) =>
              x.slice(0, i).reduce((a, b) => a + b, 0) ===
              x.slice(i + 1).reduce((a, b) => a + b, 0),
          ),
      ],
      [
        'inversoes',
        'Conte pares i < j com x[i] > x[j].',
        'Uma intercalação ordenada permite contar blocos de inversões.',
        (x) => x.reduce((s, v, i) => s + x.slice(i + 1).filter((y) => y < v).length, 0),
      ],
      [
        'saldo-minimo',
        'Qual saldo inicial inteiro mínimo e não negativo impede o acumulado de ficar abaixo de zero?',
        'Observe o menor prefixo.',
        (x) => {
          let s = 0,
            min = 0;
          for (const v of x) min = Math.min(min, (s += v));
          return -min;
        },
      ],
      [
        'produto-exceto',
        'Some, para cada índice, o produto de todos os demais números. Produto vazio vale 1.',
        'Combine produtos de prefixo e sufixo sem dividir.',
        (x) => x.reduce((s, _, i) => s + x.reduce((p, v, j) => (j === i ? p : p * v), 1), 0),
      ],
      [
        'menor-ausente',
        'Ache o menor inteiro positivo ausente.',
        'A resposta está entre 1 e n + 1.',
        (x) => {
          let k = 1;
          while (x.includes(k)) k++;
          return k;
        },
      ],
    ],
  ],
  [
    'Mapas e conjuntos',
    'Cada inteiro representa um ID. Repetições são eventos distintos.',
    values,
    [
      [
        'distintos',
        'Conte IDs distintos.',
        'Um conjunto guarda uma entrada por chave.',
        (x) => new Set(x).size,
      ],
      [
        'excedentes',
        'Quantos eventos devem ser removidos para restar um por ID?',
        'Desconte o número de chaves do total.',
        (x) => x.length - new Set(x).size,
      ],
      [
        'unicos',
        'Conte os IDs com frequência exatamente um.',
        'Conte antes de filtrar.',
        (x) => x.filter((v) => x.indexOf(v) === x.lastIndexOf(v)).length,
      ],
      [
        'primeiro-unico',
        'Devolva o índice do primeiro ID que aparece uma só vez, ou −1.',
        'Faça uma segunda passagem na ordem original.',
        (x) => x.findIndex((v) => x.indexOf(v) === x.lastIndexOf(v)),
      ],
      [
        'frequencia-maxima',
        'Qual a maior frequência de um ID? Para entrada vazia, devolva 0.',
        'Atualize o máximo a cada evento.',
        (x) => Math.max(0, ...x.map((v) => x.filter((w) => v === w).length)),
      ],
      [
        'pares-iguais',
        'Conte pares de índices i < j com o mesmo ID.',
        'Cada chegada forma pares com todas as ocorrências anteriores.',
        (x) => x.reduce((s, v, i) => s + x.slice(0, i).filter((w) => w === v).length, 0),
      ],
      [
        'pares-opostos',
        'Conte pares i < j de soma zero.',
        'Busque o oposto antes de inserir.',
        (x) => x.reduce((s, v, i) => s + x.slice(0, i).filter((w) => w === -v).length, 0),
      ],
      [
        'distancia-repeticao',
        'Devolva a menor distância entre índices distintos do mesmo ID ou −1.',
        'Basta lembrar o último índice de cada ID.',
        (x) => {
          let d = Infinity;
          for (let i = 0; i < x.length; i++) {
            const j = x.indexOf(x[i], i + 1);
            if (j >= 0) d = Math.min(d, j - i);
          }
          return isFinite(d) ? d : -1;
        },
      ],
      [
        'maioria',
        'Devolva 1 se um ID ocupa mais de metade do vetor, senão 0.',
        'Valide a frequência do candidato.',
        (x) => Number(x.some((v) => x.filter((w) => w === v).length > x.length / 2)),
      ],
      [
        'consecutivos',
        'Qual o tamanho da maior sequência de inteiros consecutivos distintos, ignorando a ordem original?',
        'Comece por valores sem predecessor.',
        (x) => {
          const s = new Set(x);
          let m = 0;
          for (const v of s) {
            let j = v;
            while (s.has(j)) j++;
            m = Math.max(m, j - v);
          }
          return m;
        },
      ],
    ],
  ],
  [
    'Busca binária',
    'Vetor de inteiros em ordem crescente, com repetições permitidas. Procure reduzir o intervalo pela metade.',
    sorted,
    [
      [
        'lower-bound',
        'Primeiro índice com valor ≥ 2. Se não existir, use n.',
        'Mantenha o intervalo semiaberto.',
        (x) => x.filter((v) => v < 2).length,
      ],
      [
        'upper-bound',
        'Primeiro índice com valor > 2. Se não existir, use n.',
        'Descarte valores iguais a 2 junto com a esquerda.',
        (x) => x.filter((v) => v <= 2).length,
      ],
      [
        'multiplicidade',
        'Quantas vezes aparece o valor 2?',
        'Subtraia os dois limites de inserção.',
        (x) => x.filter((v) => v === 2).length,
      ],
      [
        'intervalo-fechado',
        'Conte os valores entre 0 e 3, inclusive.',
        'Compare o limite superior de 3 ao inferior de 0.',
        (x) => x.filter((v) => v >= 0 && v <= 3).length,
      ],
      [
        'predecessor',
        'Último índice com valor menor que 3 ou −1.',
        'Subtraia 1 da primeira posição maior ou igual.',
        (x) => x.filter((v) => v < 3).length - 1,
      ],
      [
        'vizinho',
        'Valor mais próximo de 2. Desempate pelo menor valor. Vazio retorna 0.',
        'Compare os vizinhos do ponto de inserção.',
        (x) => (x.length ? x.reduce((a, b) => (Math.abs(a - 2) <= Math.abs(b - 2) ? a : b)) : 0),
      ],
      [
        'h-index',
        'Maior h não negativo com pelo menos h valores ≥ h.',
        'A condição fica falsa quando h cresce demais.',
        (x) => {
          let h = 0;
          while (x.filter((v) => v >= h + 1).length >= h + 1) h++;
          return h;
        },
      ],
      [
        'par-alvo',
        'Existe um par de posições distintas com soma 4? Retorne 1 ou 0.',
        'Busque o complemento apenas à direita.',
        (x) => Number(x.some((v, i) => x.includes(4 - v, i + 1))),
      ],
      [
        'primeiro-positivo',
        'Primeiro valor positivo, ou 0 se não houver.',
        'Procure a primeira posição que excede zero.',
        (x) => x.find((v) => v > 0) ?? 0,
      ],
      [
        'mediana-inferior',
        'Retorne a mediana inferior, isto é, x[floor((n−1)/2)]. Use 0 se vazio.',
        'Use acesso direto ao índice.',
        (x) => x[Math.floor((x.length - 1) / 2)] ?? 0,
      ],
    ],
  ],
  [
    'Janelas',
    'Trabalhe com trechos contíguos não vazios de números não negativos. Se nenhum trecho satisfizer o pedido, devolva 0.',
    series,
    [
      [
        'janela-tres',
        'Maior soma de exatamente três elementos.',
        'Remova o elemento que sai da janela.',
        (x) => Math.max(0, ...x.slice(2).map((v, i) => v + x[i] + x[i + 1])),
      ],
      [
        'janela-minima',
        'Menor tamanho com soma ≥ 6.',
        'Quando atingir a meta, encolha pela esquerda.',
        (x) => {
          let m = Infinity;
          for (let i = 0; i < x.length; i++) {
            let s = 0;
            for (let j = i; j < x.length; j++) if ((s += x[j]) >= 6) m = Math.min(m, j - i + 1);
          }
          return isFinite(m) ? m : 0;
        },
      ],
      [
        'janela-orcamento',
        'Maior tamanho com soma ≤ 5.',
        'A soma nunca cresce ao retirar um valor.',
        (x) => {
          let l = 0,
            m = 0,
            s = 0;
          for (let i = 0; i < x.length; i++) {
            s += x[i];
            while (s > 5) s -= x[l++];
            m = Math.max(m, i - l + 1);
          }
          return m;
        },
      ],
      [
        'dois-distintos',
        'Maior tamanho com até dois valores distintos.',
        'Remova a chave ao zerar a frequência.',
        (x) => {
          let m = 0;
          for (let i = 0; i < x.length; i++)
            for (let j = i + 1; j <= x.length; j++)
              if (new Set(x.slice(i, j)).size <= 2) m = Math.max(m, j - i);
          return m;
        },
      ],
      [
        'bloco-uniforme',
        'Maior número de valores iguais consecutivos.',
        'Recomece a contagem quando o valor mudar.',
        (x) => {
          let m = 0,
            n = 0;
          x.forEach((v, i) => (m = Math.max(m, (n = v === x[i - 1] ? n + 1 : 1))));
          return m;
        },
      ],
      [
        'trecho-crescente',
        'Comprimento do maior trecho estritamente crescente.',
        'Empates quebram o trecho.',
        (x) => {
          let m = 0,
            n = 0;
          x.forEach((v, i) => (m = Math.max(m, (n = v > x[i - 1] ? n + 1 : 1))));
          return m;
        },
      ],
      [
        'trios-distintos',
        'Conte trios contíguos sem valor repetido.',
        'Uma janela válida tem três chaves.',
        (x) => x.slice(2).filter((_, i) => new Set(x.slice(i, i + 3)).size === 3).length,
      ],
      [
        'soma-maximos',
        'Some os máximos de todas as janelas de tamanho 3.',
        'Uma fila decrescente mantém o maior candidato.',
        (x) => x.slice(2).reduce((s, v, i) => s + Math.max(v, x[i], x[i + 1]), 0),
      ],
      [
        'minimo-amplitude',
        'Menor amplitude entre janelas de tamanho 2.',
        'Use a diferença absoluta entre vizinhos.',
        (x) => (x.length < 2 ? 0 : Math.min(...x.slice(1).map((v, i) => Math.abs(v - x[i])))),
      ],
      [
        'quantas-janelas',
        'Conte trechos com soma ≤ 4.',
        'Para cada ponta direita some a quantidade de inícios válidos.',
        (x) => {
          let s = 0,
            l = 0,
            n = 0;
          for (let i = 0; i < x.length; i++) {
            s += x[i];
            while (s > 4) s -= x[l++];
            n += i - l + 1;
          }
          return n;
        },
      ],
    ],
  ],
  [
    'Pilhas e filas',
    'Um inteiro positivo coloca uma tarefa com esse ID na estrutura. Zero pede a retirada de uma tarefa. Ignore retiradas sem tarefa, salvo indicação contrária.',
    [[3, 1, 0, 2, 0], [0, 0, 1], [4, 4, 2], [2, 0, 0, 5, 1, 0], [], [1, 2, 3, 0, 0]],
    [
      [
        'topo',
        'Qual ID termina no topo da pilha? Use −1 se vazia.',
        'O último a entrar sai primeiro.',
        (x) => {
          const s: number[] = [];
          for (const v of x) {
            if (v) s.push(v);
            else s.pop();
          }
          return s.at(-1) ?? -1;
        },
      ],
      [
        'cabeca',
        'Qual ID termina na frente da fila? Use −1 se vazia.',
        'O primeiro a chegar sai primeiro.',
        (x) => {
          const q: number[] = [];
          for (const v of x) {
            if (v) q.push(v);
            else q.shift();
          }
          return q[0] ?? -1;
        },
      ],
      [
        'subfluxo',
        'Quantas retiradas encontraram a pilha vazia?',
        'Conte uma falha quando a profundidade for zero.',
        (x) => {
          let n = 0,
            f = 0;
          for (const v of x)
            if (v) n++;
            else if (n) n--;
            else f++;
          return f;
        },
      ],
      [
        'fila-pico',
        'Qual o pico de tarefas simultâneas?',
        'Registre o máximo após cada chegada.',
        (x) => {
          let n = 0,
            m = 0;
          for (const v of x) m = Math.max(m, (n = v ? n + 1 : Math.max(0, n - 1)));
          return m;
        },
      ],
      [
        'saidas-lifo',
        'Some os IDs removidos em ordem LIFO.',
        'Some apenas quando pop produzir um valor.',
        (x) => {
          let a = 0;
          const s: number[] = [];
          for (const v of x)
            if (v) s.push(v);
            else a += s.pop() ?? 0;
          return a;
        },
      ],
      [
        'saidas-fifo',
        'Some os IDs atendidos em ordem FIFO.',
        'Guarde o índice do próximo atendimento.',
        (x) => {
          let a = 0;
          const s: number[] = [];
          for (const v of x)
            if (v) s.push(v);
            else a += s.shift() ?? 0;
          return a;
        },
      ],
      [
        'capacidade',
        'Em uma fila de capacidade 2, quantas chegadas são rejeitadas por falta de espaço?',
        'Não conte uma tarefa recusada na ocupação.',
        (x) => {
          let n = 0,
            f = 0;
          for (const v of x)
            if (!v) n = Math.max(0, n - 1);
            else if (n === 2) f++;
            else n++;
          return f;
        },
      ],
      [
        'prioridade',
        'Some os IDs removidos se o maior ID tiver prioridade.',
        'Use um heap máximo ou mantenha uma lista ordenada.',
        (x) => {
          let t = 0;
          const q: number[] = [];
          for (const v of x)
            if (v) q.push(v);
            else t += q.sort((a, b) => a - b).pop() ?? 0;
          return t;
        },
      ],
      [
        'drenagem',
        'Em quantos passos uma retirada bem-sucedida deixou a fila vazia?',
        'Procure transições de 1 para 0.',
        (x) => {
          let n = 0,
            c = 0;
          for (const v of x)
            if (v) n++;
            else if (n && !--n) c++;
          return c;
        },
      ],
      [
        'espera-total',
        'Some a quantidade de tarefas na fila após cada operação.',
        'O acumulado é a área sob a curva de ocupação.',
        (x) => {
          let n = 0,
            c = 0;
          for (const v of x) c += n = v ? n + 1 : Math.max(0, n - 1);
          return c;
        },
      ],
    ],
  ],
  [
    'Árvores',
    'Árvore binária completa em largura, sem lacunas. A raiz fica em 0, os filhos de i em 2i+1 e 2i+2. Entrada vazia retorna 0.',
    [[4, 2, 6, 1, 3, 5, 7], [9], [], [1, 2], [2, -1, 3, 4, 5], [3, 1, 1], [1, 1, 1, 1, 1, 1]],
    [
      [
        'altura',
        'Calcule o número de níveis.',
        'Níveis completos têm 1, 2, 4… nós.',
        (x) => Math.ceil(Math.log2(x.length + 1)),
      ],
      [
        'folhas',
        'Some o valor das folhas.',
        'Uma folha não tem filho esquerdo.',
        (x) => x.slice(Math.floor(x.length / 2)).reduce((a, b) => a + b, 0),
      ],
      [
        'internos',
        'Quantos nós têm pelo menos um filho?',
        'Localize o último pai.',
        (x) => Math.floor(x.length / 2),
      ],
      [
        'soma-esquerda',
        'Some os valores dos filhos esquerdos.',
        'Verifique a paridade do índice.',
        (x) => x.reduce((s, v, i) => s + (i % 2 ? v : 0), 0),
      ],
      [
        'nivel-final',
        'Some o último nível ocupado.',
        'O nível d começa em 2 elevado a d menos 1.',
        (x) => x.slice(2 ** Math.floor(Math.log2(x.length)) - 1).reduce((a, b) => a + b, 0),
      ],
      [
        'ramo-esquerdo',
        'Some o caminho da raiz até a folha mais à esquerda.',
        'Siga sempre o filho esquerdo.',
        (x) => {
          let s = 0;
          for (let i = 0; i < x.length; i = 2 * i + 1) s += x[i];
          return s;
        },
      ],
      [
        'heap-valido',
        'Retorne 1 se todo pai for menor ou igual aos filhos, senão 0. Vazio vale 0.',
        'Compare cada posição com seu pai.',
        (x) => Number(x.length > 0 && x.every((v, i) => !i || v >= x[Math.floor((i - 1) / 2)])),
      ],
      [
        'melhor-caminho',
        'Maior soma da raiz até uma folha.',
        'Calcule as somas de baixo para cima.',
        (x) => {
          const a = x.slice();
          for (let i = Math.floor(x.length / 2) - 1; i >= 0; i--)
            a[i] += Math.max(a[2 * i + 1], a[2 * i + 2] ?? -Infinity);
          return a[0] ?? 0;
        },
      ],
      [
        'irmaos',
        'Conte pares de irmãos com valores iguais.',
        'Visite os filhos de cada pai com dois descendentes diretos.',
        (x) => x.filter((v, i) => i % 2 && v === x[i + 1]).length,
      ],
      [
        'espelho',
        'A árvore é simétrica em valores e forma? Retorne 1 ou 0. Vazio vale 0.',
        'Compare subárvores espelhando os filhos.',
        (x) => {
          function eq(a: number, b: number): boolean {
            return a >= x.length || b >= x.length
              ? x[a] === x[b]
              : x[a] === x[b] && eq(2 * a + 1, 2 * b + 2) && eq(2 * a + 2, 2 * b + 1);
          }
          return Number(x.length > 0 && eq(1, 2));
        },
      ],
    ],
  ],
  [
    'Grafos',
    'Grafo simples não direcionado com vértices 0, 1, 2, 3 e 4. Cada par consecutivo no vetor é uma aresta, sem repetições nem laços.',
    [
      [0, 1, 1, 2, 2, 4],
      [1, 3, 2, 4],
      [],
      [0, 1, 1, 2, 2, 0, 3, 4],
      [0, 4, 0, 2, 0, 1, 0, 3],
      [0, 1, 1, 4, 0, 2, 2, 4],
      [0, 1, 1, 2, 2, 3, 3, 4, 4, 0],
    ],
    [
      [
        'grau-zero',
        'Calcule o grau do vértice 0.',
        'Conte suas ocorrências como ponta de aresta.',
        (x) => x.filter((v) => !v).length,
      ],
      [
        'isolados',
        'Quantos vértices estão isolados?',
        'Subtraia a quantidade de vértices presentes de 5.',
        (x) => 5 - new Set(x).size,
      ],
      [
        'grau-maximo',
        'Calcule o maior grau.',
        'Atualize as duas extremidades de cada aresta.',
        (x) => Math.max(0, ...x.map((v) => x.filter((w) => w === v).length)),
      ],
      [
        'vizinhos-comuns',
        'Quantos vizinhos comuns têm os vértices 0 e 4?',
        'Interseccione suas listas de adjacência.',
        (x) => adj(x)[0].filter((v) => adj(x)[4].includes(v)).length,
      ],
      [
        'alcance',
        'Quantos vértices são alcançáveis a partir de 0, incluindo ele próprio?',
        'Expanda a fronteira sem revisitar.',
        (x) => dist(x, 0).filter(Number.isFinite).length,
      ],
      [
        'saltos',
        'Menor número de arestas entre 0 e 4 ou −1 se impossível.',
        'A busca em largura avança por distância.',
        (x) => {
          const d = dist(x, 0)[4];
          return isFinite(d) ? d : -1;
        },
      ],
      [
        'componentes',
        'Conte componentes conexos, incluindo isolados.',
        'Marque cada componente a partir de um vértice ainda não visitado.',
        (x) => [0, 1, 2, 3, 4].filter((v) => !dist(x, v).slice(0, v).some(Number.isFinite)).length,
      ],
      [
        'triangulos',
        'Quantos triângulos distintos existem?',
        'Ordene os três vértices para evitar duplicatas.',
        (x) => {
          let n = 0;
          const a = adj(x);
          for (let i = 0; i < 5; i++)
            for (const j of a[i]) for (const k of a[j]) if (i < j && j < k && a[k].includes(i)) n++;
          return n;
        },
      ],
      [
        'bipartido',
        'Retorne 1 se for possível separar as pontas de toda aresta em dois grupos, senão 0.',
        'Procure vizinhos com mesma paridade de distância no componente.',
        (x) =>
          Number(
            adj(x).every((ns, i) =>
              ns.every((j) =>
                dist(x, i).every((d, k) => !isFinite(d) || d % 2 !== dist(x, j)[k] % 2),
              ),
            ),
          ),
      ],
      [
        'diametro',
        'Maior distância mínima entre dois vértices conectados. Use 0 se todos estão isolados.',
        'Execute uma busca em largura por origem.',
        (x) => Math.max(...[0, 1, 2, 3, 4].flatMap((v) => dist(x, v)).filter(Number.isFinite)),
      ],
    ],
  ],
  [
    'Programação dinâmica',
    'Vetor não vazio de inteiros não negativos. Conte escolhas por posição, mesmo quando os valores coincidem.',
    series,
    [
      [
        'casas',
        'Maior soma sem selecionar posições vizinhas.',
        'Compare pular o item e somá-lo ao ótimo de duas posições atrás.',
        (x) => {
          let a = 0,
            b = 0;
          for (const v of x) [a, b] = [b, Math.max(b, a + v)];
          return b;
        },
      ],
      [
        'escada',
        'Quantas formas de chegar ao degrau n = x.length com saltos de 1 ou 2?',
        'Some as formas de chegar aos dois degraus anteriores.',
        (x) => {
          let a = 1,
            b = 1;
          for (let i = 1; i < x.length; i++) [a, b] = [b, a + b];
          return b;
        },
      ],
      [
        'custo-escada',
        'Comece no índice 0 ou 1. Pague cada posição visitada e avance 1 ou 2 até alcançar ou passar do fim. Qual o custo mínimo?',
        'Mantenha os custos dos dois pontos anteriores.',
        (x) => {
          let a = 0,
            b = 0;
          for (const v of x) [a, b] = [b, v + Math.min(a, b)];
          return Math.min(a, b);
        },
      ],
      [
        'lis',
        'Tamanho da maior subsequência estritamente crescente, com saltos permitidos.',
        'Calcule o melhor comprimento terminado em cada índice.',
        (x) => {
          const d = x.map(() => 1);
          for (let i = 0; i < x.length; i++)
            for (let j = 0; j < i; j++) if (x[j] < x[i]) d[i] = Math.max(d[i], 1 + d[j]);
          return Math.max(...d);
        },
      ],
      [
        'moedas',
        'Cada valor positivo é uma moeda reutilizável. Quantidade mínima para somar 7, ou −1. Ignore zeros.',
        'O custo de zero é zero e os demais começam infinitos.',
        (x) => {
          const d = [0, ...Array<number>(7).fill(Infinity)];
          for (let i = 1; i <= 7; i++)
            for (const v of x) if (v && v <= i) d[i] = Math.min(d[i], 1 + d[i - v]);
          return isFinite(d[7]) ? d[7] : -1;
        },
      ],
      [
        'subconjuntos',
        'Conte subconjuntos de posições com soma igual a 4.',
        'Atualize em ordem decrescente para usar cada posição só uma vez.',
        (x) => {
          const d = [1, 0, 0, 0, 0];
          for (const v of x) for (let j = 4; j >= v; j--) d[j] += d[j - v];
          return d[4];
        },
      ],
      [
        'mochila',
        'Maior soma até 6, usando cada posição no máximo uma vez.',
        'Mantenha as somas alcançáveis.',
        (x) => {
          let s = [0];
          for (const v of x) s = s.concat(s.map((a) => a + v).filter((a) => a <= 6));
          return Math.max(...s);
        },
      ],
      [
        'particao',
        'É possível dividir todos os itens em dois conjuntos de mesma soma? Permita conjunto vazio. Retorne 1 ou 0.',
        'Procure a metade da soma total.',
        (x) => {
          let s = [0];
          for (const v of x) s = s.concat(s.map((a) => a + v));
          return Number(s.includes(x.reduce((a, b) => a + b, 0) / 2));
        },
      ],
      [
        'saltos-minimos',
        'De 0 até o último índice, avance entre 1 e x[i] posições. Menor número de saltos ou −1.',
        'Propague o custo mínimo para posições alcançáveis.',
        (x) => {
          const d = x.map((_, i) => (i ? Infinity : 0));
          for (let i = 0; i < x.length; i++)
            for (let j = i + 1; j <= i + x[i] && j < x.length; j++) d[j] = Math.min(d[j], d[i] + 1);
          return isFinite(d[d.length - 1]) ? d[d.length - 1] : -1;
        },
      ],
      [
        'palindromo-cortes',
        'Mínimo de elementos a excluir para obter um palíndromo.',
        'Resolva intervalos menores primeiro. Se as pontas coincidirem, conserve ambas.',
        (x) => {
          function f(i: number, j: number): number {
            return i >= j
              ? 0
              : x[i] === x[j]
                ? f(i + 1, j - 1)
                : 1 + Math.min(f(i + 1, j), f(i, j - 1));
          }
          return f(0, x.length - 1);
        },
      ],
    ],
  ],
  [
    'Ordenação e decisões gulosas',
    'Inteiros não negativos. Cada posição representa um item distinto.',
    series,
    [
      [
        'compras',
        'Com orçamento 6, qual o maior número de itens que você pode comprar?',
        'Comece pelos mais baratos.',
        (x) => {
          let b = 6;
          return x
            .slice()
            .sort((a, b) => a - b)
            .filter((v) => (b -= v) >= 0).length;
        },
      ],
      [
        'barcos',
        'Cada barco leva até duas pessoas e peso total 7. Quantos barcos são necessários? Pesos entre 0 e 7.',
        'Tente colocar o mais leve junto do mais pesado.',
        (x) => {
          const a = x.slice().sort((a, b) => a - b);
          let l = 0,
            r = a.length - 1,
            n = 0;
          while (l <= r) {
            if (a[l] + a[r] <= 7) l++;
            r--;
            n++;
          }
          return n;
        },
      ],
      [
        'lucros',
        'Lucro máximo com compras e vendas ilimitadas, no máximo uma unidade em posse e sem taxas.',
        'Some cada subida entre instantes consecutivos.',
        (x) => x.slice(1).reduce((s, v, i) => s + Math.max(0, v - x[i]), 0),
      ],
      [
        'espera-minima',
        'Todas as tarefas chegam juntas. Um servidor executa uma por vez. Minimize a soma dos tempos de espera antes do início.',
        'Ordene por duração crescente.',
        (x) =>
          x
            .slice()
            .sort((a, b) => a - b)
            .reduce((s, v, i) => s + v * (x.length - i - 1), 0),
      ],
      [
        'ajustes',
        'Quantos incrementos unitários são necessários para tornar o vetor estritamente crescente sem reordenar?',
        'Corrija cada posição para o menor valor permitido.',
        (x) => {
          let p = -1,
            n = 0;
          for (const v of x) {
            p = Math.max(v, p + 1);
            n += p - v;
          }
          return n;
        },
      ],
      [
        'mediana-custo',
        'Menor soma de distâncias absolutas para reunir todos os itens em um mesmo inteiro.',
        'Escolha uma mediana.',
        (x) => {
          const m = x.slice().sort((a, b) => a - b)[Math.floor(x.length / 2)];
          return x.reduce((s, v) => s + Math.abs(v - m), 0);
        },
      ],
      [
        'cordas',
        'Una sempre duas cordas até sobrar uma. Cada união custa a soma dos comprimentos. Minimize o custo total.',
        'Reinsira a união das duas menores cordas.',
        (x) => {
          const a = x.slice();
          let n = 0;
          while (a.length > 1) {
            a.sort((a, b) => b - a);
            const v = a.pop()! + a.pop()!;
            n += v;
            a.push(v);
          }
          return n;
        },
      ],
      [
        'alcanca-fim',
        'Comece no índice 0 e avance até x[i] posições por salto. É possível chegar ao último índice? Retorne 1 ou 0.',
        'Mantenha a posição mais distante alcançável.',
        (x) => {
          let r = 0;
          for (let i = 0; i <= r && i < x.length; i++) r = Math.max(r, i + x[i]);
          return Number(r >= x.length - 1);
        },
      ],
      [
        'retirar-metade',
        'Quantos itens, no mínimo, somam pelo menos metade do total? Se o total for zero, use 0.',
        'Escolha os maiores primeiro.',
        (x) => {
          let t = x.reduce((a, b) => a + b, 0) / 2,
            n = 0;
          for (const v of x.slice().sort((a, b) => b - a))
            if (t > 0) {
              t -= v;
              n++;
            }
          return n;
        },
      ],
      [
        'triangulo',
        'Maior perímetro de triângulo não degenerado com três comprimentos da lista ou 0.',
        'Teste trios consecutivos em ordem decrescente.',
        (x) => {
          const a = x.slice().sort((a, b) => b - a);
          for (let i = 2; i < a.length; i++)
            if (a[i] + a[i - 1] > a[i - 2]) return a[i] + a[i - 1] + a[i - 2];
          return 0;
        },
      ],
    ],
  ],
  [
    'Máscaras de bits',
    'Cada item é uma máscara inteira de quatro bits, entre 0 e 15. O bit menos significativo ocupa a posição 0.',
    [[1, 2, 4, 8], [0], [3, 5, 7], [15, 15], [0, 1, 3, 1], [9, 10, 12]],
    [
      [
        'uniao',
        'Retorne a máscara com todos os bits presentes em pelo menos um item.',
        'Combine com OU.',
        (x) => x.reduce((a, b) => a | b, 0),
      ],
      [
        'comuns',
        'Máscara dos bits ativos em todos os itens.',
        'Comece com quatro bits ativos.',
        (x) => x.reduce((a, b) => a & b, 15),
      ],
      [
        'impares',
        'Máscara dos bits ativos em quantidade ímpar de itens.',
        'Cada XOR alterna as posições ativas.',
        (x) => x.reduce((a, b) => a ^ b, 0),
      ],
      [
        'potencias',
        'Quantos itens são potências de dois? Zero não conta.',
        'Remova o bit 1 menos significativo.',
        (x) => x.filter((v) => v > 0 && !(v & (v - 1))).length,
      ],
      [
        'bits-ativos',
        'Some as quantidades de bits ativos de todos os itens.',
        'Conte um bit a cada operação v AND (v−1).',
        (x) => x.reduce((s, v) => s + v.toString(2).replaceAll('0', '').length, 0),
      ],
      [
        'bit-dois',
        'Quantas máscaras têm o bit de posição 2 ativo?',
        'Isole a máscara 4.',
        (x) => x.filter((v) => v & 4).length,
      ],
      [
        'complemento',
        'Quais bits nunca aparecem? Retorne a máscara limitada a quatro bits.',
        'Inverta a união e descarte os bits altos.',
        (x) => 15 ^ x.reduce((a, b) => a | b, 0),
      ],
      [
        'xor-maximo',
        'Maior XOR entre duas posições distintas. Use 0 para lista unitária.',
        'Compare com os valores anteriores.',
        (x) => Math.max(...x.flatMap((v) => x.map((w) => v ^ w))),
      ],
      [
        'pares-disjuntos',
        'Conte pares i < j que não compartilham bits ativos.',
        'O E bit a bit precisa ser zero.',
        (x) => x.reduce((s, v, i) => s + x.slice(i + 1).filter((w) => !(v & w)).length, 0),
      ],
      [
        'bits-mutaveis',
        'Máscara das posições que variam ao longo da lista.',
        'Remova da união os bits comuns a todos.',
        (x) => x.reduce((a, b) => a | b, 0) ^ x.reduce((a, b) => a & b, 15),
      ],
    ],
  ],
];

function adj(x: number[]) {
  const a = Array.from({ length: 5 }, (): number[] => []);
  for (let i = 0; i < x.length; i += 2) {
    a[x[i]].push(x[i + 1]);
    a[x[i + 1]].push(x[i]);
  }
  return a;
}
function dist(x: number[], start: number) {
  const a = adj(x),
    d = Array<number>(5).fill(Infinity),
    q = [start];
  d[start] = 0;
  for (const u of q)
    for (const v of a[u])
      if (!Number.isFinite(d[v])) {
        d[v] = d[u] + 1;
        q.push(v);
      }
  return d;
}
export const drills = units.flatMap(([topic, context, inputs, tasks], index) =>
  tasks.map(([slug, goal, hint, solve], order) => ({
    free: order < 2,
    topic,
    context,
    goal,
    slug: 'pratica-' + slug,
    order,
    index,
    hint,
    solve,
    inputs,
  })),
);
export type Drill = (typeof drills)[number];
export function drillSpec(d: Drill): Exercise {
  return {
    signature: 'resolver(x: number[]): number',
    hint: d.hint,
    production:
      'Se o volume crescer cem vezes, qual operação vai dominar o custo? Justifique o tempo e a memória da sua solução.',
    cases: d.inputs.map((x) => [[x], d.solve(x)]),
  };
}
