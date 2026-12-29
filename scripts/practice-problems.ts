import { activityFromSpec } from '../lib/practice/editorial';
import type { Category } from '../lib/content/schemas';
type Strategy = [
  name: string,
  time: string,
  space: string,
  reason: string,
  lines: [string, string][],
];
function problem(
  slug: string,
  title: string,
  categories: Category[],
  body: string,
  example: string,
  hint: string,
  production: string,
  tests: [number[], number][],
  brute: Strategy,
  optimal: Strategy,
) {
  const signature = 'resolver(x: number[]): number';
  const activities = [
    activityFromSpec('principal', 'Problema principal', '', {
      signature,
      hint,
      production,
      cases: tests.map(([x, y]) => [[x], y]),
    }),
  ];
  const solutions = [brute, optimal].map(([name, time, space, rationale, lines], i) => {
    const kind = i ? 'optimal' : 'brute-force';
    const code = ['function ' + signature + ' {', ...lines.map(([line]) => '  ' + line), '}'].join(
      '\n',
    );
    return {
      meta: {
        slug: kind,
        kind,
        name,
        language: 'typescript',
        entryFunction: 'resolver',
        complexity: { time, space, rationale },
      },
      introMd: rationale,
      codeByLanguage: {
        typescript: code,
        javascript: code
          .replace(signature, 'resolver(x)')
          .replace(':number[]', '')
          .replace('shift()!', 'shift()'),
      },
      annotations: lines.map(([, note], j) => ({
        line: j + 2,
        level1: note,
        level2: note + '\n\n' + example,
        level3: rationale,
        concepts: [],
        warnings: [],
      })),
    };
  });
  return {
    slug,
    title,
    body:
      body + '\n\n### Exemplo comentado\n\n' + example + '\n\n### Para refletir\n\n' + production,
    metadata: {
      activities,
      solutions,
      difficulty: 'medium',
      categories,
      estimatedMinutes: 25,
      access: 'pro',
      examples: tests
        .slice(0, 2)
        .map(([x, y]) => ({ input: 'x = ' + JSON.stringify(x), output: String(y) })),
      tags: categories,
      prerequisites: [],
      constraints: ['0 ≤ x.length ≤ 10⁵'],
    },
  };
}
export const additions = [
  problem(
    'primeira-versao-invalida',
    'Primeira versão com falha',
    ['binary-search', 'arrays'],
    'Uma sequência de builds tem resultados **0** (sucesso) ou **1** (falha). Depois da primeira falha, todas as versões seguintes falham. Devolva o primeiro índice com falha ou −1 se não houver. Os índices começam em zero.',
    'Em [0, 0, 1, 1], o índice 2 falhou. O índice 1 ainda passou, então 2 marca a fronteira.',
    'Guarde o intervalo ainda indeciso. Um 1 no meio pode ser a primeira falha.',
    'Quantas consultas a um serviço remoto seriam necessárias para um milhão de versões?',
    [
      [[0, 0, 1, 1], 2],
      [[], -1],
      [[1], 0],
      [[0, 0], -1],
      [[0, 1, 1], 1],
    ],
    [
      'Varredura',
      'O(n)',
      'O(1)',
      'No pior caso, a última versão é a primeira a falhar.',
      [
        [
          'for(let i=0;i<x.length;i++) if(x[i]===1)return i',
          'Percorra a lista na ordem em que os builds foram gerados.',
        ],
        ['return -1', 'Nenhum build falhou.'],
      ],
    ],
    [
      'Busca binária',
      'O(log n)',
      'O(1)',
      'A cada teste descartamos metade do intervalo, usando dois limites.',
      [
        ['let l=0,r=x.length', 'O limite da direita é exclusivo.'],
        ['while(l<r){', 'Enquanto houver candidatos, teste o meio.'],
        ['  const m=Math.floor((l+r)/2)', 'Arredonde para baixo para garantir avanço.'],
        [
          '  if(x[m]===1) r=m; else l=m+1',
          'Uma falha mantém m como fronteira possível. Um sucesso descarta m.',
        ],
        ['}', 'Os dois limites se encontram na fronteira.'],
        ['return l===x.length?-1:l', 'A posição depois da lista representa ausência de falha.'],
      ],
    ],
  ),
  problem(
    'fila-atendimento',
    'Fila de atendimento',
    ['queues', 'arrays'],
    'Cada inteiro positivo representa a chegada de uma senha. Cada zero chama a senha mais antiga, se houver. Retorne a **última senha chamada** ou −1 se ninguém foi atendido.',
    'Em [8, 3, 0, 5, 0], a primeira chamada retira 8 e a segunda retira 3. A senha 5 ainda aguarda.',
    'Avance um índice de leitura a cada atendimento válido.',
    'Como limitar a memória usada por senhas já atendidas em um serviço contínuo?',
    [
      [[8, 3, 0, 5, 0], 3],
      [[], -1],
      [[0, 0], -1],
      [[7, 0, 0], 7],
      [[2, 2, 0, 3, 0], 2],
    ],
    [
      'Remoção no início',
      'O(n²)',
      'O(n)',
      'Remover o primeiro item pode deslocar todos os outros elementos do vetor.',
      [
        ['const q:number[]=[];let last=-1', 'A fila começa vazia e ainda não houve atendimento.'],
        [
          'for(const v of x) if(v)q.push(v);else if(q.length)last=q.shift()!',
          'Atenda apenas quando houver alguém esperando.',
        ],
        ['return last', 'Chegadas após a última chamada não mudam a resposta.'],
      ],
    ],
    [
      'Índice de leitura',
      'O(n)',
      'O(n)',
      'Cada senha entra uma vez e cada leitura é direta. O vetor ainda guarda o histórico.',
      [
        ['const q:number[]=[];let head=0,last=-1', 'head indica a primeira senha pendente.'],
        [
          'for(const v of x) if(v)q.push(v);else if(head<q.length)last=q[head++]',
          'Avance a cabeça sem deslocar as demais senhas.',
        ],
        ['return last', 'Se a fila nunca avançou, o valor continua −1.'],
      ],
    ],
  ),
  problem(
    'arvore-maior-nivel',
    'Maior soma por nível',
    ['trees', 'arrays'],
    'Receba uma árvore binária completa, em largura e sem lacunas, com valores inteiros entre −1000 e 1000. Retorne a maior soma entre níveis ocupados. Para árvore vazia, devolva 0.',
    'Em [5, −1, 2, 4, 3], as somas são 5, 1 e 7. O último nível é parcial e vence.',
    'O nível de profundidade d possui até 2 elevado a d nós.',
    'Como a representação mudaria se faltassem nós no meio da árvore?',
    [
      [[5, -1, 2, 4, 3], 7],
      [[], 0],
      [[-4, -2, -3], -4],
      [[3], 3],
      [[1, 2, 3, 4, 5, 6, 7], 22],
    ],
    [
      'Agrupar por profundidade',
      'O(n log n)',
      'O(log n)',
      'Cada nó sobe até a raiz para descobrir seu nível. Há uma soma por nível.',
      [
        ['const sums:number[]=[]', 'Reserve uma posição para cada nível encontrado.'],
        ['for(let i=0;i<x.length;i++){', 'Examine cada posição em largura.'],
        [
          '  let d=0;for(let j=i;j>0;j=Math.floor((j-1)/2))d++',
          'Conte quantos pais separam o nó da raiz.',
        ],
        ['  sums[d]=(sums[d]??0)+x[i]', 'Acumule no nível correto.'],
        ['}', 'Todas as somas estão prontas.'],
        [
          'return x.length?Math.max(...sums):0',
          'Somente a árvore vazia recebe zero por definição.',
        ],
      ],
    ],
    [
      'Faixas contíguas',
      'O(n)',
      'O(1)',
      'A largura dobra entre níveis. Cada nó é somado exatamente uma vez.',
      [
        ['let best=-Infinity', 'O melhor nível pode ter soma negativa.'],
        ['for(let w=1;w<=x.length;w*=2){', 'O nível de largura w começa no índice w−1.'],
        ['  let sum=0', 'Zere apenas a soma do nível atual.'],
        [
          '  for(let j=w-1;j<Math.min(2*w-1,x.length);j++)sum+=x[j]',
          'Limite a leitura ao tamanho real da árvore.',
        ],
        ['  best=Math.max(best,sum)', 'Compare níveis completos e parciais da mesma maneira.'],
        ['}', 'Não restam nós por visitar.'],
        ['return x.length?best:0', 'A árvore sem nós não tem nível vencedor.'],
      ],
    ],
  ),
  problem(
    'custo-do-salto',
    'Caminho de menor esforço',
    ['dynamic-programming', 'arrays'],
    'Você começa na primeira pedra e pode avançar uma ou duas posições. Cada salto custa a diferença absoluta entre as alturas das pontas. As alturas inteiras variam de 0 a 10000. Calcule o custo mínimo até a última pedra. Lista vazia ou unitária tem custo 0.',
    'Em [10, 30, 20], ir direto custa 10. Passar por 30 custaria 20 + 10.',
    'Guarde o menor custo para chegar a cada uma das duas últimas pedras.',
    'Como recuperar o caminho percorrido se o cliente precisar das posições?',
    [
      [[10, 30, 20], 10],
      [[], 0],
      [[8], 0],
      [[1, 4], 3],
      [[1, 5, 2, 6], 5],
    ],
    [
      'Tabela de custos',
      'O(n)',
      'O(n)',
      'Cada posição recebe no máximo duas propostas. A tabela guarda todos os custos intermediários.',
      [
        ['const dp=Array(x.length).fill(Infinity);dp[0]=0', 'A primeira posição não exige salto.'],
        [
          'for(let i=0;i<x.length;i++)for(let j=i+1;j<=i+2&&j<x.length;j++)',
          'Envie propostas às próximas duas posições válidas.',
        ],
        [
          '  dp[j]=Math.min(dp[j],dp[i]+Math.abs(x[i]-x[j]))',
          'Guarde a chegada mais barata em cada destino.',
        ],
        ['return dp.at(-1)??0', 'O custo da última pedra já inclui todos os saltos.'],
      ],
    ],
    [
      'Memória constante',
      'O(n)',
      'O(1)',
      'Os próximos custos dependem apenas das duas últimas posições.',
      [
        ['let a=0,b=Math.abs(x[1]-x[0])', 'O único caminho para a segunda pedra é o salto direto.'],
        ['if(x.length<2)return 0', 'Sem segunda pedra não há custo.'],
        ['for(let i=2;i<x.length;i++)', 'Avalie cada destino a partir da terceira pedra.'],
        [
          '  [a,b]=[b,Math.min(a+Math.abs(x[i]-x[i-2]),b+Math.abs(x[i]-x[i-1]))]',
          'Ambos os candidatos usam os valores anteriores à atribuição.',
        ],
        ['return b', 'O último custo calculado é o mínimo global.'],
      ],
    ],
  ),
  problem(
    'troco-minimo',
    'Troco com moedas de 1, 5 e 10',
    ['greedy', 'math'],
    'Cada posição contém uma compra com troco inteiro entre 0 e 100. Você tem moedas ilimitadas de 1, 5 e 10. Retorne o total mínimo de moedas para pagar cada troco separadamente.',
    'Para [9, 11], use cinco moedas para 9 e duas para 11. O total é 7, pois os trocos não podem ser combinados.',
    'Dez unidades de valor 1 podem ser substituídas por uma única moeda de 10.',
    'A mesma regra funciona com moedas de 1, 3 e 4 para um troco de 6?',
    [
      [[9, 11], 7],
      [[], 0],
      [[0, 0], 0],
      [[20], 2],
      [[4, 5, 10], 6],
    ],
    [
      'Tabela de mínimos',
      'O(n + M)',
      'O(M)',
      'M é o maior troco. A tabela compara todas as moedas permitidas para cada valor.',
      [
        ['const dp=[0]', 'O troco zero usa zero moedas.'],
        [
          'const max=x.reduce((m,v)=>Math.max(m,v),0);for(let i=1;i<=max;i++)',
          'Preencha os valores intermediários em ordem crescente.',
        ],
        [
          '  dp[i]=1+Math.min(dp[i-1],dp[i-5]??Infinity,dp[i-10]??Infinity)',
          'Teste qual moeda pode encerrar o pagamento com menor custo.',
        ],
        ['return x.reduce((s,v)=>s+dp[v],0)', 'Cada compra consulta o mínimo correspondente.'],
      ],
    ],
    [
      'Escolha gulosa',
      'O(n)',
      'O(1)',
      'Cinco moedas de 1 podem virar uma de 5 e duas de 5 podem virar uma de 10. Esses agrupamentos sempre reduzem o total.',
      [
        ['let count=0', 'Inicie o total da caixa.'],
        [
          'for(const v of x)count+=Math.floor(v/10)+Math.floor(v%10/5)+v%5',
          'Use dezenas, depois uma moeda de 5 se couber, por fim as unidades.',
        ],
        ['return count', 'Some as quantidades sem misturar os saldos.'],
      ],
    ],
  ),
  problem(
    'permissoes-alteradas',
    'Permissões que mudaram',
    ['bit-manipulation', 'arrays'],
    'Cada inteiro de 0 a 15 representa quatro permissões de um usuário em um instante. Conte quantos bits mudam entre instantes consecutivos e some todas as mudanças. O primeiro registro é a referência.',
    'Em [3, 5, 4], 0011 vira 0101 com duas mudanças. Depois 0101 vira 0100 com mais uma. Total de 3.',
    'O XOR destaca exatamente os bits que diferem entre dois estados.',
    'Se os eventos chegassem fora de ordem, ainda faria sentido comparar vizinhos?',
    [
      [[3, 5, 4], 3],
      [[], 0],
      [[15], 0],
      [[1, 1, 1], 0],
      [[0, 15, 0], 8],
    ],
    [
      'Comparar cada posição',
      'O(n · b)',
      'O(1)',
      'Para cada uma das transições são avaliadas b posições. Aqui b vale 4.',
      [
        ['let total=0', 'O estado inicial não conta como mudança.'],
        [
          'for(let i=1;i<x.length;i++)for(let j=0;j<4;j++)',
          'Visite os quatro bits de cada par consecutivo.',
        ],
        [
          '  if(((x[i]>>j)&1)!==((x[i-1]>>j)&1))total++',
          'Desloque o bit desejado para a posição de unidade e compare.',
        ],
        ['return total', 'Cada diferença contribuiu uma unidade.'],
      ],
    ],
    [
      'XOR e bits ativos',
      'O(n + k)',
      'O(1)',
      'k é o total de mudanças. Cada iteração interna apaga um bit ativo.',
      [
        ['let total=0', 'Acumule as mudanças de todo o histórico.'],
        ['for(let i=1;i<x.length;i++){', 'Compare cada registro com seu antecessor.'],
        ['  let mask=x[i]^x[i-1]', 'Bits iguais viram zero e bits diferentes viram um.'],
        [
          '  while(mask){mask&=mask-1;total++}',
          'Remova o bit ativo menos significativo até a máscara ficar vazia.',
        ],
        ['}', 'Passe à próxima transição.'],
        ['return total', 'A contagem final inclui mudanças repetidas no mesmo bit.'],
      ],
    ],
  ),
];
