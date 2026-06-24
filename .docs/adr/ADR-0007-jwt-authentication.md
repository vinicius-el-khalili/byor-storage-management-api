# ADR-0007: Autenticação JWT com Credencial Estática

## Contexto
A API precisava de uma camada de autenticação para proteger seus endpoints. Como este projeto é uma **demonstração técnica** sem requisito de múltiplos usuários, cadastro ou perfis, não havia justificativa para introduzir um modelo `User`, tabela de credenciais, hashing de senha e fluxo de registro — tudo isso adicionaria superfície (schema, migration, repositório, testes) sem agregar ao que está sendo avaliado.

Era preciso decidir **como** autenticar de forma simples, segura o suficiente para a demo, e idiomática para NestJS.

## Decisão
Autenticação baseada em **uma única credencial estática definida por variável de ambiente**, emitindo um **JWT de acesso** (sem refresh token):

1. **Credencial via env** (`AUTH_USERNAME` / `AUTH_PASSWORD`). O `POST /auth/login` compara o corpo da requisição com esses valores. Não há banco de usuários.
2. **JWT de acesso apenas**, assinado com `JWT_SECRET` e expiração configurável (`JWT_EXPIRES_IN`, default `1h`). Refresh token foi deixado de fora por escopo.
3. **Passport** (`@nestjs/passport` + `passport-jwt`) como mecanismo de validação — o caminho idiomático do NestJS, com `JwtStrategy` + `AuthGuard`.
4. **Guard global + opt-out** (`@Public()`). Um `JwtAuthGuard` registrado via `APP_GUARD` protege **todas** as rotas por padrão; apenas as marcadas com o decorator `@Public()` (hoje, só o login) ficam abertas. "Seguro por padrão": uma rota nova nasce protegida.

### Estrutura
```
src/modules/auth/
  ├── auth.module.ts            # JwtModule + PassportModule + APP_GUARD global
  ├── controllers/              # POST /auth/login (@Public)
  ├── services/                 # AuthService: valida credencial e assina o JWT
  ├── strategies/jwt.strategy.ts# passport-jwt: extrai Bearer, valida assinatura/exp
  ├── guards/jwt-auth.guard.ts  # AuthGuard('jwt') com bypass via @Public()
  ├── decorators/public.decorator.ts
  └── dtos/                     # LoginRequest / AuthResponse (accessToken)
```

## Justificativa
- **Simplicidade proporcional ao escopo**: sem usuários reais, um par usuário/senha em env entrega autenticação funcional sem schema/migration/hashing. Mesma filosofia de "pragmatismo sobre completude" do [ADR-0006](./ADR-0006-prisma-error-handling.md).
- **Idiomático**: Passport é o padrão de fato do NestJS — strategy + guard são reconhecíveis e fáceis de revisar.
- **Seguro por padrão**: o guard global evita o erro clássico de esquecer de proteger um endpoint novo; o opt-out explícito (`@Public()`) torna a exceção visível no código.
- **Convenção de DTO preservada**: o `AuthService` devolve o token cru (a "entidade"); o controller o embrulha no `AuthResponseDto`, como nas demais rotas.

## Alternativas Consideradas
- **Modelo `User` + cadastro + bcrypt**: autenticação "de produção".
  - Prós: realista, múltiplos usuários, senhas com hash.
  - Contras: schema, migration, repositório, fluxo de registro e testes — peso desproporcional para uma demo de credencial única. **Rejeitado por escopo.**
- **`@nestjs/jwt` puro com guard manual** (sem Passport):
  - Prós: uma dependência a menos.
  - Contras: validação de token escrita à mão. Passport é mais idiomático e o custo da dependência é baixo. **Rejeitado.**
- **Access + refresh token**:
  - Prós: sessões mais longas com tokens de acesso curtos.
  - Contras: armazenamento/rotação de refresh, endpoint extra e mais testes, sem ganho para a demo. **Rejeitado por escopo.**
- **Guard opt-in por rota** (`@UseGuards` em cada handler):
  - Prós: explícito, sem "mágica" global.
  - Contras: fácil esquecer de proteger uma rota nova. **Rejeitado** em favor de "seguro por padrão".

## Consequências
- ✅ Autenticação funcional sem banco de usuários nem migration.
- ✅ Todas as rotas protegidas por padrão; exceções explícitas via `@Public()`.
- ✅ Padrão idiomático NestJS, fácil de revisar e estender.
- ⚠️ Credencial **única e estática**: não há multiusuário, revogação individual nem rotação de senha sem alterar o env e reiniciar.
- ⚠️ Comparação de credencial por igualdade simples (`===`); aceitável para um segredo estático único, mas não é constante no tempo.
- ⚠️ Sem refresh token: ao expirar, o cliente refaz o login.
- ❌ Não é autenticação "de produção". Evoluir para isso (modelo `User`, hashing, refresh, papéis) seria o próximo passo natural caso o projeto saia da fase de demonstração.

## Nota sobre escopo
O `JWT_SECRET` default no `.env` (`dev-secret-change-me`) é apenas para desenvolvimento e **deve** ser trocado por um segredo forte em qualquer ambiente real. As variáveis estão documentadas no `.env.example`.

## Status
Aceito
