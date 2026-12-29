# Laboratório de algoritmos do ACITE

## Roteiro de aceite

Com a conta conectada, abra /problems/two-sum?practice=1. Em Guiado, avance para o segundo 3 e confira que a busca pelo complemento encontra o índice 0. Troque a entrada e o alvo. Em Prática, retorne [0,0] e observe a primeira divergência. Implemente a busca correta e recarregue o catálogo. Abrir ambas as soluções não deve concluir o exercício.

Com Pro, abra /tracks/algoritmos-em-producao e selecione Top K. O exercício trabalha com frequência, não com magnitude. Confira a raiz da árvore ao inserir um ID mais frequente. Sem Pro, a página bloqueada deve mostrar uma prévia, sem editor, solução ou botão de conclusão.

## Conteúdo

- O banco é a fonte editorial. As adaptações de leitura em lib/content/study-path.ts não gravam alterações. Corrija dados legados no admin e remova as respectivas adaptações depois de validar.
- Rode pnpm validate:content com DATABASE_URL apontando para o catálogo a conferir. O comando lê publicações e verifica referências, exemplos presentes, cobertura das trilhas, anotações canônicas, soluções TypeScript e sincronização das traduções e formato das simulações. Não atesta a equivalência semântica das traduções nem a complexidade assintótica. Em CI a base efêmera tem um exercício sintético.
- Rode pnpm test e pnpm build. O arquivo scripts/validate-content.ts é o verificador antigo de arquivos, disponível por pnpm validate:legacy.
- A avaliação usa Sucrase para remover tipos e QuickJS em Web Worker. Não executa testes de compilação TypeScript. Os rascunhos ficam em sessionStorage. Resultados e agenda usam o formato de progresso existente. O intervalo avança após sucesso sem dica em revisão vencida. Contadores de prática não comprovam autoria nem ausência de consultas externas.

## Exercícios de cada problema

No painel Admin, abra Conteúdo, edite um problema e use “Exercícios da aba Praticar”. O exercício principal aproveita o enunciado do problema se o seu Markdown ficar em branco. Nas variações, preencha o Markdown, a assinatura, a dica e os testes. Cada par JSON guarda uma lista de argumentos e a saída esperada. Por exemplo, para uma função que soma o vetor, use [[[[2,3]],5],[[[]],0]]. O primeiro teste é visível e o último fica para revisão.

A fonte editorial é metadata.activities em contents. O acesso é o do problema. Os IDs das variações preservam os rascunhos e as revisões mesmo depois de alterar o título. O endereço antigo /practice redireciona ao catálogo. Links antigos de exercícios redirecionam para o problema correspondente.

Os arquivos scripts/practice-catalog.ts e scripts/practice-problems.ts servem à importação inicial, não à edição cotidiana. O comando node --env-file=.env --import tsx scripts/import-practice.ts simula a migração do catálogo original e desfaz a transação. A opção --publish grava a migração. Não execute para atualizar exercícios já editados.

O editor executa JavaScript e TypeScript sem verificação estática de tipos. Em Guiado, o aluno estima tempo e espaço da estratégia descrita. A pergunta não mede o código enviado. Os exemplos passo a passo são fixos, exceto os laboratórios de Two Sum e Top K.

O mapeamento de linhas das traduções em lib/content/translated-steps.ts depende da versão do código. Ao editar uma solução, confira as correspondências e rode pnpm validate:content novamente. Não há tutor de IA.
