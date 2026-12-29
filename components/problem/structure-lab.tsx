import { useState } from 'react';
import { pairs, ranking } from '@/lib/practice/traces';
import { Button } from '@/components/ui/button';

const demos = {
  'two-sum': {
    question: 'Em [3, 3], alvo 6, quais índices formam o par?',
    options: ['0 e 0', '0 e 1', 'Nenhum'],
    answer: 1,
    why: 'A busca antes da inserção evita reutilizar o índice atual.',
    compare:
      'Dois laços podem comparar n(n−1)/2 pares. Com mapa, são até n buscas em tempo médio constante e até n posições extras.',
    input: '3, 3',
    param: 6,
  },
  'top-k-streams-heap': {
    question:
      'Ao reter os dois IDs mais frequentes, qual candidato deve ficar na raiz do heap mínimo?',
    options: ['O menos frequente do heap', 'O maior ID do fluxo', 'O mais frequente do heap'],
    answer: 0,
    why: 'Assim podemos remover o candidato mais fraco quando o tamanho passar de k.',
    compare:
      'Para u IDs distintos, ordenar custa O(u log u). Depois de contar n eventos, o heap seleciona em O(u log(k + 1)). O mapa de contagens ainda usa O(u).',
    input: '1, 1, 1, 2, 2, 3, 4, 4, 4, 4',
    param: 2,
  },
};
export function StructureLab({ slug }: { slug: string }) {
  const heap = slug === 'top-k-streams-heap';
  if (!heap && slug !== 'two-sum')
    return (
      <p>
        Antes de programar, preveja o resultado do exemplo e identifique uma entrada que quebra a
        abordagem mais simples.
      </p>
    );
  return <Trace heap={heap} />;
}
function Trace({ heap }: { heap: boolean }) {
  const demo = heap ? demos['top-k-streams-heap'] : demos['two-sum'];
  const [choice, pick] = useState(-1);
  const [input, change] = useState(demo.input);
  const [param, setParam] = useState(String(demo.param));
  const [step, move] = useState(0);
  const values = input.split(',').map((v) => Number(v.trim()));
  const valid =
    /^\s*-?\d+(\s*,\s*-?\d+)*\s*$/.test(input) &&
    values.length <= 18 &&
    values.every((v) => Math.abs(v) <= 999) &&
    /^-?\d{1,4}$/.test(param) &&
    (!heap || (+param >= 1 && +param <= Math.min(new Set(values).size, 7)));
  const frames = !valid ? [] : heap ? ranking(values, +param) : pairs(values, +param);
  const current = frames[step];
  return (
    <div className="space-y-4 border border-indigo-500/50 p-5">
      <h3 className="font-bold">{demo.question}</h3>
      <div className="flex flex-wrap gap-2">
        {demo.options.map((o, i) => (
          <Button
            key={o}
            variant={choice === i ? 'default' : 'outline'}
            className="rounded-none whitespace-normal h-auto"
            onClick={() => pick(i)}
          >
            {o}
          </Button>
        ))}
      </div>
      {choice >= 0 && (
        <p role="status">
          {choice === demo.answer ? 'Correto. ' : 'Tente outra vez. '}
          {demo.why}
        </p>
      )}
      <div className="flex flex-wrap gap-4">
        <label className="grow text-sm">
          Entrada · até 18 inteiros de −999 a 999
          <input
            className="block border p-2 w-full bg-background font-mono"
            value={input}
            maxLength={110}
            onChange={(e) => {
              change(e.target.value);
              move(0);
            }}
          />
        </label>
        <label className="text-sm">
          {heap ? 'k · até 7 IDs distintos' : 'Alvo'}
          <input
            className="block border p-2 w-28 bg-background"
            value={param}
            onChange={(e) => {
              setParam(e.target.value);
              move(0);
            }}
          />
        </label>
      </div>
      {current ? (
        <div aria-live="polite" className="space-y-3">
          <p className="font-mono text-sm">
            {step + 1} / {frames.length} · {current.label}
          </p>
          <div className="flex flex-wrap gap-2">
            {current.cells.map((cell, i) => (
              <div
                key={i}
                className={
                  'border p-3 text-center font-mono ' +
                  (current.active === i ? 'bg-indigo-600 text-white' : 'bg-muted')
                }
              >
                {cell}
                <small className="block">{heap ? 'ID × freq.' : 'i = ' + i}</small>
              </div>
            ))}
          </div>
          {heap && (
            <svg
              viewBox="0 0 480 160"
              className="mx-auto max-w-lg w-full"
              aria-label="Heap mínimo em árvore"
              role="img"
            >
              {current.cells.map(
                (_, i) =>
                  i > 0 && (
                    <line
                      key={i}
                      x1={[240, 120, 360, 60, 180, 300, 420][i]}
                      y1={i < 3 ? 80 : 135}
                      x2={i < 3 ? 240 : i < 5 ? 120 : 360}
                      y2={i < 3 ? 25 : 80}
                      stroke="currentColor"
                    />
                  ),
              )}
              {current.cells.map((cell, i) => (
                <g
                  key={i}
                  transform={
                    'translate(' +
                    [240, 120, 360, 60, 180, 300, 420][i] +
                    ',' +
                    (i === 0 ? 25 : i < 3 ? 80 : 135) +
                    ')'
                  }
                >
                  <rect x="-52" y="-18" width="104" height="36" fill={i ? '#334155' : '#4f46e5'} />
                  <text fill="white" y="5" textAnchor="middle" fontSize="15">
                    {cell}
                  </text>
                </g>
              ))}
            </svg>
          )}
          <p>
            {current.detail}
            {!heap && step === frames.length - 1 && !current.detail.includes('Par encontrado')
              ? ' Fim da busca sem par.'
              : ''}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="rounded-none"
              disabled={!step}
              onClick={() => move(step - 1)}
            >
              Anterior
            </Button>
            <Button
              className="rounded-none"
              disabled={step === frames.length - 1}
              onClick={() => move(step + 1)}
            >
              Próximo passo
            </Button>
          </div>
        </div>
      ) : (
        <p role="alert">
          Confira os limites e separe os números com vírgulas.
          {heap ? ' Use k entre 1 e o número de IDs distintos, até 7.' : ''}
        </p>
      )}
      <p className="text-sm text-muted-foreground">{demo.compare}</p>
    </div>
  );
}
