'use client';
import { usePractice } from '@/hooks/use-practice';
import type { Exercise } from '@/lib/practice/exercises';
import { AlgorithmWalkthrough } from './algorithm-walkthrough';
import { Button } from '@/components/ui/button';
import { Play, Lightbulb } from 'lucide-react';

const levels = {
  retry: 'Em prática',
  assisted: 'Resolvido com ajuda',
  independent: 'Resolvido sem dicas',
  mastered: 'Revisado sem dicas',
};
export function PracticeLab({ slug, exercise }: { slug: string; exercise?: Exercise }) {
  const spec = exercise;
  return spec ? (
    <Editor slug={slug} spec={spec} />
  ) : (
    <p>Para este problema, explore as estratégias na aba Soluções.</p>
  );
}

function Editor({ slug, spec }: { slug: string; spec: Exercise }) {
  const lab = usePractice(slug, spec);
  const { report, practice, mode, busy } = lab;
  const exam = mode === 'Entrevista';
  return (
    <section className="space-y-6">
      <header className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="font-mono uppercase tracking-widest text-xs text-indigo-600 dark:text-indigo-300">
            Laboratório / Código
          </p>
          <h2 className="text-2xl font-bold mt-1">
            {lab.review ? 'Revisão com caso adicional' : 'Teste sua solução'}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1">
          {['Guiado', 'Prática', 'Entrevista'].map((m) => (
            <Button
              key={m}
              size="sm"
              className="rounded-none"
              variant={mode === m ? 'default' : 'outline'}
              aria-pressed={mode === m}
              disabled={busy || mode === m}
              onClick={() => lab.changeMode(m)}
            >
              {m}
            </Button>
          ))}
        </div>
      </header>
      {exam ? (
        <p className="border-l-4 border-orange-500 pl-4">
          Simulação de 20 minutos ·{' '}
          <b className="font-mono">
            {Math.floor(lab.seconds / 60)}:{String(lab.seconds % 60).padStart(2, '0')}
          </b>{' '}
          · Explique sua estratégia e o custo em tempo e espaço.{' '}
          {lab.seconds === 0 ? 'Tempo encerrado. Volte à prática para continuar.' : ''}
        </p>
      ) : null}
      {mode === 'Guiado' && <AlgorithmWalkthrough slug={slug} />}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 border border-border">
          <div className="bg-muted px-4 py-3 text-xs font-mono text-foreground border-b">
            <label>
              Linguagem{' '}
              <select
                className="border border-border bg-background text-foreground p-2"
                value={lab.language}
                disabled={busy}
                onChange={(e) =>
                  lab.changeLanguage(e.target.value === 'javascript' ? 'javascript' : 'typescript')
                }
              >
                <option value="typescript">TypeScript</option>
                <option value="javascript">JavaScript</option>
              </select>
            </label>{' '}
            · execução local
          </div>
          <textarea
            aria-label={lab.language === 'typescript' ? 'Código TypeScript' : 'Código JavaScript'}
            spellCheck={false}
            disabled={busy}
            value={lab.code}
            onChange={(e) => lab.update(e.target.value)}
            maxLength={16000}
            className="block min-h-80 w-full resize-y bg-background text-foreground caret-primary p-4 font-mono text-sm leading-6 focus:outline-indigo-400"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && (!exam || lab.seconds > 0)) {
                e.preventDefault();
                lab.run();
              }
            }}
          />
          <div className="flex flex-wrap gap-3 p-3">
            <Button
              className="rounded-none"
              onClick={lab.run}
              disabled={busy || (exam && !lab.seconds)}
            >
              <Play size={16} />
              {busy ? 'Executando…' : 'Executar testes'}
            </Button>
            {!exam && (
              <Button
                className="rounded-none"
                variant="outline"
                disabled={busy || lab.hint}
                onClick={lab.help}
              >
                <Lightbulb size={16} />
                Dica
              </Button>
            )}
          </div>
        </div>
        <aside className="min-w-0 break-words border border-border p-5 space-y-4">
          <h3 className="font-bold">Exemplo de teste</h3>
          <p className="text-sm text-muted-foreground">
            Argumentos na ordem da função
            {spec.rule === 'mutate'
              ? '. Modifique o primeiro vetor no lugar.'
              : spec.rule
                ? ' · ordem livre'
                : ''}
          </p>
          <code className="block break-all">
            {JSON.stringify(spec.cases[0][0])} → {JSON.stringify(spec.cases[0][1])}
          </code>
          {lab.hint && <p className="border-l-2 border-amber-500 pl-3 text-sm">{spec.hint}</p>}
          {lab.usedHelp && (
            <p className="text-xs text-muted-foreground">Dica consultada hoje nesta aba.</p>
          )}
          <div role="status" className="break-words">
            {report && (
              <>
                <strong
                  className={
                    report.error
                      ? 'text-orange-600 dark:text-orange-300'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }
                >
                  {report.passed} de {report.total} testes passaram
                </strong>
                <p className="mt-2 text-sm">
                  {report.error || 'Agora explique por que sua solução funciona.'}
                </p>
              </>
            )}
          </div>
          {practice && (
            <p className="text-sm border-t pt-3">
              {levels[practice.outcome]} · {practice.attempts} tentativa(s)
              <br />
              Revisão em {new Date(practice.next).toLocaleDateString('pt-BR')}
            </p>
          )}
        </aside>
      </div>
      <p className="text-xs text-muted-foreground">
        Ctrl + Enter para testar. TypeScript sem verificação de tipos. Cada caso tem limite de tempo
        e memória. O rascunho fica nesta aba.
      </p>
      <div className="border-l-4 border-indigo-500 p-5 bg-muted/40">
        <h3 className="font-bold mb-2">Em produção</h3>
        {spec.production}
      </div>
    </section>
  );
}
