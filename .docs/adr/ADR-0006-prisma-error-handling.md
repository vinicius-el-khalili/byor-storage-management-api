# ADR-0006: Tratamento de Erros do Prisma

## Contexto
As operações de banco (via Prisma) podem falhar por inúmeros motivos: violação de constraint única, foreign key inexistente, registro não encontrado, banco indisponível, etc. Sem tratamento, esses erros vazam para o cliente de duas formas ruins:

1. **Resposta inadequada**: o erro do Prisma vira um `500 Internal Server Error` genérico, sem indicar ao cliente o que ele pode corrigir.
2. **Brecha de segurança**: a `message` nativa do Prisma expõe detalhes internos — caminho de arquivo, trecho da query e o endereço do servidor de banco. Exemplo real observado durante o desenvolvimento:

   ```
   Invalid `this.prisma.example.create()` invocation in
   /home/.../example.repository.ts:23:40
   Can't reach database server at 127.0.0.1:5432
   ```

Era preciso decidir **como** traduzir erros do Prisma em respostas HTTP seguras e úteis.

## Problema com o Prisma "nativo"
O Prisma **não oferece um mecanismo nativo realmente funcional** para tratar erros de forma amigável a uma API HTTP. O que ele fornece é cru:

- Classes de erro genéricas (`PrismaClientKnownRequestError`, `PrismaClientValidationError`, etc.) que você precisa testar manualmente com `instanceof`.
- Códigos de erro string (`P2002`, `P2025`, ...) documentados, mas sem nenhum mapeamento pronto para status HTTP nem mensagens.
- Uma `message` voltada para o **desenvolvedor**, não para o cliente — e que vaza internals.

Ou seja: qualquer tratamento decente é responsabilidade da aplicação. Não existe "modo seguro" embutido.

## Decisão
Centralizar o tratamento numa única função `handlePrismaError` (`src/modules/prisma/prisma.errors.ts`), chamada nos `catch` do repositório. As decisões concretas foram:

1. **Status único `424 FAILED_DEPENDENCY`** para todo erro de banco não mapeado por camadas superiores. A falha vem de uma dependência externa (o banco), então o `424` comunica isso de forma honesta sem nos obrigar a escolher um status "perfeito" por código.
2. **Mensagens genéricas, específicas só para um subconjunto mapeado.** Mapeamos apenas os códigos que um CRUD comum realmente dispara e que o cliente consegue agir a respeito (`P2002` unique, `P2003` foreign key, `P2000` value too long, `P2011` null constraint, `P2025` not found). Qualquer outro código cai num fallback genérico (`database operation failed`).
3. **Nada de internals para o cliente.** A mensagem crua do Prisma vai **apenas para o log do servidor** (`Logger`), e o cliente recebe só um resumo seguro no formato `<resource> <motivo>`.
4. **Passthrough de `HttpException`.** Exceções já mapeadas por camadas acima (ex.: o `NotFoundException` lançado pelo service quando `findById` não acha o registro) passam direto, sem serem reembaladas.

## Justificativa
- **Segurança em primeiro lugar**: a prioridade era parar o vazamento de path/query/IP. Log no servidor + mensagem genérica resolve isso sem perder capacidade de debug.
- **Pragmatismo sobre completude**: mapear os ~30 códigos do Prisma traria pouco valor — a maioria é problema de infra (cliente não age), bug de schema (não deve ser exposto) ou é barrada antes pelo `ValidationPipe` global. Mapear 5 códigos cobre os casos reais de uma API CRUD.
- **Simplicidade e legibilidade**: a versão final é uma função + um mapa simples (código → sufixo de mensagem). Sem `Record` de funções, sem tabelas gigantes, sem hierarquia de exceptions por código. Fácil de revisar.
- **Honestidade do status**: `424` deixa explícito que a falha veio da dependência de banco, em vez de fingir granularidade (409/404/422 por código) que não estávamos dispostos a manter.

## Alternativas Consideradas
- **Mapeamento exaustivo (todos os códigos → status HTTP semântico)**:
  - Prós: respostas mais precisas (409 para conflito, 404 para não encontrado, 422 para constraint, etc.).
  - Contras: muito código para manter, tabelas grandes, baixa relação sinal/ruído, e a maioria dos códigos nunca ocorre nesta API. Avaliado e **rejeitado por complexidade**.

- **Não tratar / repassar a mensagem do Prisma**:
  - Prós: zero esforço.
  - Contras: vaza internals (brecha de segurança) e devolve `500` genérico. **Rejeitado**.

- **Status único `424` + mensagens genéricas para um subconjunto mapeado** (escolhido):
  - Prós: simples, seguro, suficiente para o cliente entender a categoria do erro.
  - Contras: menos granularidade de status HTTP; mensagens propositalmente vagas.

**Decisão**: status único `424` com subconjunto mapeado, por equilibrar segurança, utilidade e simplicidade.

## Consequências
- ✅ Nenhum detalhe interno (path, query, host do banco) chega ao cliente.
- ✅ Cliente recebe uma categoria útil do erro nos casos comuns (`example unique constraint failed`, `example not found`, ...).
- ✅ Causa completa preservada nos logs do servidor para debug.
- ✅ Código pequeno e fácil de revisar.
- ⚠️ Todos os erros de banco compartilham o status `424`, então o cliente diferencia os casos pela **mensagem**, não pelo status code.
- ⚠️ Códigos fora do subconjunto mapeado retornam mensagem genérica.
- ❌ Não é a solução mais robusta possível (sem status semântico por código, sem i18n, sem detalhe de campo).

## Nota sobre escopo
Seria perfeitamente possível um tratamento mais robusto — status HTTP semântico por código, extração do campo violado (`error.meta?.target`), mensagens internacionalizadas, etc. **Optou-se conscientemente por não fazer isso agora**: este projeto é uma **demonstração técnica** com tempo limitado, e a solução atual cobre os casos reais com segurança. Caso o projeto evolua para produção (especialmente se o schema ganhar relações), revisitar o mapeamento dos códigos `P2003`/`P2014`/`P2025` e considerar status semânticos seria o próximo passo natural.

## Status
Aceito
