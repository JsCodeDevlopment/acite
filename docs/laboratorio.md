# Laboratório de algoritmos do ACITE

## Roteiro de aceite

Com a conta conectada, abra /problems/two-sum?practice=1. Em Guiado, avance para o segundo 3 e confira que a busca pelo complemento encontra o índice 0. Troque a entrada e o alvo. Em Prática, retorne [0,0] e observe a primeira divergência. Implemente a busca correta e recarregue o catálogo. Abrir ambas as soluções não deve concluir o exercício.

Com Pro, abra /tracks/algoritmos-em-producao e selecione Top K. O exercício trabalha com frequência, não com magnitude. Confira a raiz da árvore ao inserir um ID mais frequente. Sem Pro, a página bloqueada deve mostrar uma prévia, sem editor, solução ou botão de conclusão.

## Conteúdo

- O banco é a fonte editorial. As adaptações de leitura em lib/content/study-path.ts não gravam alterações. Corrija dados legados no admin e remova as respectivas adaptações depois de validar.
- Para adicionar prática, cadastre a assinatura, a dica, a pergunta de produção e os casos em lib/practice/exercises.ts. O último é adicional na revisão. O exercício normal usa os demais. O primeiro fica visível. Os objetos de teste são locais e não servem para certificação.
- Rode pnpm validate:content com DATABASE_URL apontando para o catálogo a conferir. O comando lê publicações e verifica referências, exemplos presentes, cobertura das trilhas, anotações canônicas, soluções TypeScript e sincronização das traduções e formato das simulações. Não atesta a equivalência semântica das traduções nem a complexidade assintótica. Em CI a base efêmera tem um exercício sintético.
- Rode pnpm test e pnpm build. O arquivo scripts/validate-content.ts é o verificador antigo de arquivos, disponível por pnpm validate:legacy.
- A avaliação usa Sucrase para remover tipos e QuickJS em Web Worker. Não executa testes de compilação TypeScript. Os rascunhos ficam em sessionStorage. Resultados e agenda usam o formato de progresso existente. O intervalo avança após sucesso sem dica em revisão vencida. Contadores de prática não comprovam autoria nem ausência de consultas externas.

## Prática por tema

Em /practice há 100 exercícios curtos em dez módulos, separados dos 20 problemas guiados. Os dois primeiros de cada módulo são gratuitos. O servidor verifica a assinatura antes de montar os casos do exercício Pro. Os gabaritos executáveis ficam em lib/practice/drills.ts. O navegador recebe entradas e saídas para correção local.

O editor executa JavaScript e TypeScript sem verificação estática de tipos. Em Guiado, o aluno estima tempo e espaço da estratégia descrita. A pergunta não mede o código enviado. Os exemplos passo a passo são fixos, exceto os laboratórios de Two Sum e Top K.

O mapeamento de linhas das traduções em lib/content/translated-steps.ts depende da versão do código. Ao editar uma solução, confira as correspondências e rode pnpm validate:content novamente. Não há tutor de IA.
