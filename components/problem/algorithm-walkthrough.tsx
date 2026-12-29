import { useState } from 'react';
import { lessons } from '@/lib/practice/lessons';
import { Button } from '@/components/ui/button';
import { StructureLab } from './structure-lab';
export function AlgorithmWalkthrough({ slug }: { slug: string }) {
  const [index, move] = useState(0);
  const [time, setTime] = useState('');
  const [space, setSpace] = useState('');
  const [checked, check] = useState(false);
  if (!lessons[slug]) return <StructureLab slug={slug} />;
  const [strategy, t, s, why, ...frames] = lessons[slug];
  const options = Array.from(new Set(['1', 'log n', 'n', 'n log n', 'n²', t, s]));
  const frame = frames[index];
  return (
    <div className="space-y-4">
      {frame ? (
        <section className="border border-border p-5 space-y-4 bg-card">
          <div className="flex items-center gap-3 flex-wrap">
            <strong className="mr-auto">
              Exemplo guiado · {index + 1}/{frames.length}
            </strong>
            <Button variant="outline" size="sm" disabled={!index} onClick={() => move(index - 1)}>
              Anterior
            </Button>
            <Button variant="outline" size="sm" onClick={() => move((index + 1) % frames.length)}>
              {index === frames.length - 1 ? 'Reiniciar' : 'Avançar'}
            </Button>
          </div>
          <div className="flex gap-2 flex-wrap font-mono">
            {frame[0].split(' ').map((cell, i) => (
              <span
                key={i}
                className={
                  'min-w-12 px-3 py-3 border text-center text-lg ' +
                  (frame[1].includes(i)
                    ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                    : 'bg-muted')
                }
              >
                {cell}
              </span>
            ))}
          </div>
          <p aria-live="polite">{frame[2]}</p>
        </section>
      ) : (
        <StructureLab slug={slug} />
      )}
      <section className="border-l-4 border-indigo-500 bg-muted/40 p-5 space-y-3">
        <h3 className="font-bold">Quanto custa essa estratégia?</h3>
        <p>{strategy}</p>
        <p className="text-sm text-muted-foreground">
          Escolha os limites mais justos para o pior caso. Considere operações de mapa em tempo
          médio constante e ignore o espaço da saída.
        </p>
        <div className="flex flex-wrap gap-4 items-end">
          {[time, space].map((value, i) => (
            <label key={i} className="grid text-sm gap-1">
              {i ? 'Espaço auxiliar' : 'Tempo'}
              <select
                className="border bg-background p-2 font-mono"
                value={value}
                onChange={(e) => {
                  check(false);
                  (i ? setSpace : setTime)(e.target.value);
                }}
              >
                <option value="">Escolha</option>
                {options.map((o) => (
                  <option key={o} value={o}>
                    O({o})
                  </option>
                ))}
              </select>
            </label>
          ))}
          <Button disabled={!time || !space} onClick={() => check(true)}>
            Conferir
          </Button>
        </div>
        {checked && (
          <p role="status">
            <strong>
              {time === t && space === s
                ? 'Correto!'
                : time === t
                  ? 'Revise o espaço.'
                  : space === s
                    ? 'Revise o tempo.'
                    : 'Revise os dois custos.'}
            </strong>{' '}
            Tempo O({t}) · Espaço O({s}). {why}
          </p>
        )}
      </section>
    </div>
  );
}
