export interface Frame {
  label: string;
  cells: string[];
  active: number;
  detail: string;
}
export function pairs(a: number[], target: number) {
  const map = new Map<number, number>(),
    frames: Frame[] = [];
  for (const [i, x] of a.entries()) {
    const j = map.get(target - x);
    frames.push({
      label: 'Índice ' + i + ' · buscar ' + (target - x),
      cells: a.map(String),
      active: i,
      detail:
        'Mapa antes da busca: ' +
        ([...map].map(([v, k]) => v + ' → ' + k).join(', ') || 'vazio') +
        (j === undefined
          ? '. Guarde ' + x + ' no índice ' + i + '.'
          : '. Par encontrado nos índices ' + j + ' e ' + i + '.'),
    });
    if (j !== undefined) break;
    map.set(x, i);
  }
  return frames;
}
export function ranking(events: number[], k: number) {
  const freq = new Map<number, number>(),
    heap: number[] = [],
    frames: Frame[] = [];
  for (const id of events) freq.set(id, (freq.get(id) ?? 0) + 1);
  const weight = (id: number) => freq.get(id) ?? 0;
  const less = (a: number, b: number) =>
    weight(a) < weight(b) || (weight(a) === weight(b) && a > b);
  const swap = (i: number, j: number) => {
    [heap[i], heap[j]] = [heap[j], heap[i]];
  };
  for (const id of freq.keys()) {
    let index = heap.length;
    heap.push(id);
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!less(heap[index], heap[parent])) break;
      swap(index, parent);
      index = parent;
    }
    let removed;
    if (heap.length > k) {
      removed = heap[0];
      heap[0] = heap.pop()!;
      index = 0;
      while (index * 2 + 1 < heap.length) {
        let child = index * 2 + 1;
        if (child + 1 < heap.length && less(heap[child + 1], heap[child])) child++;
        if (!less(heap[child], heap[index])) break;
        swap(index, child);
        index = child;
      }
    }
    frames.push({
      label: 'ID ' + id + ' · ' + weight(id) + ' ocorrências',
      cells: heap.map((v) => v + ' × ' + weight(v)),
      active: 0,
      detail:
        (removed === undefined ? 'Há espaço.' : 'Sai o ID ' + removed + '.') +
        ' A raiz guarda o candidato mais fraco. Em empate, mantemos o menor ID.',
    });
  }
  return frames;
}
