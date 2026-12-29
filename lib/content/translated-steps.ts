import { createHash } from 'node:crypto';
import type { Language, LineAnnotation, Solution } from './schemas';
import { canSync } from './language';

type Mapping = { lines: Record<number, number>; notes?: Record<number, [string, string, string]> };
// Índices do simulador canônico → operações equivalentes na edição traduzida.
const maps: Record<string, Mapping> = {
  '863acd9ecb300222': {
    lines: {
      1: 1,
      2: 3,
      3: 4,
      6: 8,
      7: 11,
      8: 10,
      10: 9,
      11: 10,
      12: 12,
      13: 13,
      17: 17,
      18: 18,
      19: 19,
      20: 20,
      21: 21,
      22: 22,
      23: 23,
      24: 24,
      28: 28,
      29: 29,
      30: 30,
      31: 31,
      32: 32,
      34: 34,
    },
  },
  '232dbba8238043bd': { lines: { 1: 1, 2: 3, 3: 4, 4: 5, 5: 6, 6: 9, 7: 19, 8: 9, 9: 19 } },
  c7411c98eb7e537e: {
    lines: {
      1: 1,
      2: 2,
      3: 3,
      6: 6,
      7: 7,
      8: 8,
      10: 11,
      11: 12,
      12: 13,
      13: 14,
      17: 19,
      18: 20,
      19: 21,
      20: 22,
      21: 25,
      22: 27,
      23: 28,
      24: 31,
      28: 37,
      29: 38,
      30: 39,
      31: 40,
      32: 43,
      34: 49,
    },
  },
  abb859cfa320de88: {
    lines: {
      1: 1,
      2: 2,
      3: 3,
      4: 5,
      5: 6,
      7: 10,
      8: 12,
      9: 13,
      10: 15,
      11: 14,
      12: 16,
      13: 18,
      14: 21,
      15: 24,
      16: 26,
      17: 27,
      18: 28,
      19: 29,
      23: 33,
    },
    notes: {
      14: [
        'Inicialize o heap mínimo.',
        'heap.Init organiza os candidatos segundo Less.',
        'A versão Go mantém a ordem parcial a cada inserção. Não é preciso ordenar toda a fila.',
      ],
      16: [
        'Extraia a menor distância.',
        'heap.Pop restaura o heap e devolve um par.',
        'Uma entrada antiga pode permanecer na fila. Compare sua distância com dist antes de relaxar arestas.',
      ],
    },
  },
  e5781727ddccba2e: {
    lines: {
      1: 1,
      2: 2,
      3: 3,
      4: 5,
      5: 6,
      7: 8,
      8: 9,
      9: 11,
      10: 12,
      11: 13,
      12: 15,
      13: 17,
      14: 18,
      16: 20,
      17: 22,
      18: 23,
      21: 26,
      23: 28,
      24: 32,
    },
  },
  a5760e91bdb5e1ed: {
    lines: {
      1: 1,
      2: 2,
      3: 3,
      4: 4,
      5: 5,
      7: 7,
      8: 8,
      9: 9,
      10: 10,
      11: 11,
      12: 12,
      13: 13,
      14: 13,
      16: 15,
      17: 16,
      18: 17,
      21: 20,
      23: 22,
      24: 23,
    },
  },
  b10b681cbfc027da: {
    lines: {
      1: 1,
      2: 2,
      3: 2,
      4: 3,
      7: 3,
      9: 5,
      10: 6,
      13: 7,
      15: 7,
      16: 8,
      20: 10,
      21: 10,
      24: 12,
    },
    notes: {
      3: [
        'Registre o prefixo vazio.',
        'A soma zero já apareceu uma vez antes do primeiro valor.',
        'Sem essa entrada, um intervalo que começa no índice zero pode passar despercebido.',
      ],
      7: [
        'Procure a soma anterior.',
        'A consulta ao mapa devolve a frequência e um indicador de presença.',
        'Se a soma atual menos um prefixo anterior é k, cada ocorrência desse prefixo define um intervalo distinto.',
      ],
    },
  },
  a3f5fbbc7e6b47d0: {
    lines: {
      1: 1,
      2: 2,
      3: 3,
      4: 4,
      7: 6,
      9: 8,
      10: 9,
      13: 10,
      15: 12,
      16: 13,
      20: 16,
      21: 16,
      24: 19,
    },
  },
  '48638ebda8cd4689': { lines: { 1: 1, 2: 2, 3: 3, 4: 4, 6: 11, 7: 16 } },
  '2f946e03091a18c9': {
    lines: { 1: 1, 2: 2, 3: 3, 4: 4, 6: 6, 36: 8, 37: 9, 38: 11, 40: 18 },
    notes: {
      7: [
        'Prepare a fila de prioridade.',
        'heap.Init usa a comparação definida em Less.',
        'O menor contador fica na raiz. Isso permite remover um candidato em tempo logarítmico.',
      ],
      9: [
        'Insira o par frequência e ID.',
        'heap.Push acrescenta o par e restaura a propriedade de heap.',
        'A biblioteca usa Less e Swap para reposicionar o novo elemento.',
      ],
      11: [
        'Remova o menos frequente.',
        'Ao passar de k elementos, heap.Pop remove a raiz.',
        'Restam os k maiores contadores vistos até agora. O mapa ainda ocupa espaço proporcional aos IDs distintos.',
      ],
      16: [
        'Extraia os IDs restantes.',
        'Cada remoção devolve o item de menor frequência ainda presente.',
        'A ordem final pode diferir da implementação TypeScript. O exercício aceita qualquer ordem dos IDs.',
      ],
      18: [
        'Retorne o resultado.',
        'O vetor reúne os IDs selecionados.',
        'Para u IDs distintos, a seleção custa O(u log(k + 1)) após a contagem.',
      ],
    },
  },
};

export function translatedSteps(solution: Solution, lang: Language) {
  const code = solution.codeByLanguage[lang] ?? '';
  const ts = solution.codeByLanguage.typescript ?? '';
  const hash = createHash('sha256')
    .update(code.trimEnd().replaceAll('\r', ''))
    .digest('hex')
    .slice(0, 16);
  const map = maps[hash];
  if (!map)
    return {
      annotations: canSync(lang, code, ts, solution.annotations)
        ? solution.annotations.filter((a) => code.split('\n')[a.line - 1]?.trim())
        : [],
      lines: undefined,
    };
  const byLine = new Map<number, LineAnnotation>();
  for (const annotation of solution.annotations) {
    const line = map.lines[annotation.line];
    if (!line) continue;
    const existing = byLine.get(line);
    byLine.set(line, {
      ...annotation,
      line,
      emphasis: undefined,
      level2: existing ? existing.level2 + '\n\n' + annotation.level2 : annotation.level2,
    });
  }
  for (const [key, [level1, level2, level3]] of Object.entries(map.notes ?? {})) {
    byLine.set(+key, { line: +key, level1, level2, level3, concepts: [], warnings: [] });
  }
  return { annotations: [...byLine.values()].sort((a, b) => a.line - b.line), lines: map.lines };
}
