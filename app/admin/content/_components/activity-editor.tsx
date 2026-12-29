'use client';
import { activityError, type Activity } from '@/lib/practice/editorial';
import { MarkdownEditor } from './markdown-editor';
import { Button } from '@/components/ui/button';
export function ActivityEditor({
  items,
  onChange,
}: {
  items: Activity[];
  onChange: (items: Activity[]) => void;
}) {
  const error = activityError(items);
  const field = 'block w-full border p-2 bg-background mt-1 font-mono text-sm';
  return (
    <section className="border p-4 space-y-3">
      <h3 className="font-bold">Exercícios da aba Praticar · {items.length}</h3>
      <p className="text-sm text-muted-foreground">
        O principal usa o enunciado acima. Cada variação tem seu próprio Markdown e progresso. Todos
        seguem o acesso deste problema.
      </p>
      {items.map((a, i) => {
        const set = (change: Partial<Activity>) =>
          onChange(items.map((old, j) => (i === j ? { ...old, ...change } : old)));
        return (
          <details key={a.id} className="border p-3">
            <summary className="cursor-pointer font-semibold">
              {i + 1}. {a.title || 'Sem título'}
            </summary>
            <div className="space-y-4 mt-4">
              {(['title', 'signature'] as const).map((k) => (
                <label className="block" key={k}>
                  {k === 'title' ? 'Título' : 'Assinatura da função'}
                  <input
                    className={field}
                    value={a[k]}
                    onChange={(e) => set({ [k]: e.target.value })}
                  />
                </label>
              ))}
              {a.id !== 'principal' && (
                <label className="block">
                  Solução visual em JavaScript
                  <textarea
                    rows={8}
                    className={field}
                    value={a.reference ?? ''}
                    onChange={(e) => set({ reference: e.target.value })}
                  />
                </label>
              )}
              <MarkdownEditor value={a.body} onChange={(body) => set({ body })} />
              <label className="block">
                Dica
                <textarea
                  className={field}
                  value={a.hint}
                  onChange={(e) => set({ hint: e.target.value })}
                />
              </label>
              <label className="block">
                Pergunta de aplicação
                <textarea
                  className={field}
                  value={a.production}
                  onChange={(e) => set({ production: e.target.value })}
                />
              </label>
              <label className="block">
                Comparação
                <select
                  value={a.rule ?? ''}
                  className={field}
                  onChange={(e) => set({ rule: (e.target.value || undefined) as Activity['rule'] })}
                >
                  <option value="">Exata</option>
                  <option value="mutate">Primeiro vetor modificado</option>
                  <option value="unordered">Ordem livre</option>
                  <option value="groups">Grupos em ordem livre</option>
                </select>
              </label>
              <label className="block">
                Testes JSON · pares de argumentos e resposta. O primeiro é o exemplo e o último fica
                para a revisão.
                <textarea
                  rows={5}
                  className={field}
                  value={a.tests}
                  onChange={(e) => set({ tests: e.target.value })}
                />
              </label>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (confirm('Remover este exercício ao salvar?'))
                    onChange(items.filter((x) => x.id !== a.id));
                }}
              >
                Remover exercício
              </Button>
            </div>
          </details>
        );
      })}
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          onChange([
            ...items,
            {
              id: items.length ? 'pratica-' + crypto.randomUUID() : 'principal',
              title: items.length ? 'Nova variação' : 'Problema principal',
              body: '',
              hint: '',
              production: '',
              signature: 'resolver(x: number[]): number',
              tests: '[[[[1,2]],3],[[[]],0]]',
            },
          ])
        }
      >
        + Adicionar exercício
      </Button>
    </section>
  );
}
