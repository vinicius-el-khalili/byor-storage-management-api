# Infleet — Diferenciais de Engenharia

> Este documento lista o que foi construído **sobre** um projeto NestJS padrão.
> A regra de negócio é propositalmente mínima (um CRUD de referência `example`);
> o investimento foi em **fundação de produção**: ambiente, arquitetura, segurança,
> observabilidade e decisões documentadas.

## Ponto de partida vs. estado atual

O template `nest new` entrega: um `AppController` com `getHello()`, um `AppService`,
ESLint/Prettier básicos e um `.spec` de exemplo. **Sem** banco, Docker, auth, docs,
validação ou tratamento de erros. Tudo abaixo foi adicionado deliberadamente.

---

## 1. Ambiente 100% containerizado / Dev Container

- **Dev Container** (`.devcontainer/devcontainer.json`) — o projeto abre dentro do
  container no VS Code, com **zero dependências locais** (sem Node/npm/git no host).
- **Dockerfile** Node 20 Alpine — instala git, dependências e roda `prisma generate`
  no build.
- **docker-compose** orquestrando `app` + `postgres` com `stdin/tty` para shell
  interativo, rede dedicada (`app_network`) e volumes para `node_modules` e dados.
- Documentado no **ADR-0001**.

## 2. PostgreSQL dockerizado e orquestrado

- **Postgres 16 Alpine** como serviço no compose, credenciais via `.env`.
- **Healthcheck** (`pg_isready`) + `depends_on: condition: service_healthy` — a app
  só sobe quando o banco está realmente pronto, não apenas "iniciado".
- Volume persistente (`postgres_data`) e port mapping parametrizado por env.

## 3. Documentação de API (Swagger / OpenAPI)

- Swagger UI em `/swagger`, **habilitado só em desenvolvimento** (desligado em prod).
- `DocumentBuilder` com esquema de segurança **BearerAuth** (`access-token`),
  integrado à autenticação JWT.
- Documentado no **ADR-0002**.

## 4. Logging estruturado (Pino)

- **Pino** via `nestjs-pino` — logs JSON estruturados, **prontos para Datadog/ELK/
  CloudWatch**.
- `pino-pretty` colorido em dev; JSON puro em produção.
- `LoggerErrorInterceptor` global logando todos os erros automaticamente.
- Documentado no **ADR-0003**.

## 5. ADRs — Architecture Decision Records

7 ADRs em `.docs/adr/`, incluindo duas **rejeições conscientes** que registram o que
foi decidido **não** construir e por quê:

- **ADR-0004** — request tracing (AsyncLocalStorage) adiado até haver microsserviços.
- **ADR-0005** — stack Loki+Grafana adiada até haver multi-serviço/produção.

Documentar trade-offs e não-decisões é o que separa um template de um projeto pensado.

## 6. Validação de requests (ValidationPipe global)

- `ValidationPipe` global com `whitelist`, `forbidNonWhitelisted` e `transform`.
- DTOs com `class-validator` / `class-transformer` — rejeita campos não declarados e
  faz coerção de tipos automaticamente.

## 7. Prisma 7 em arquitetura de camadas

- **Prisma 7** sobre Postgres usando o **driver adapter `@prisma/adapter-pg`**
  (abordagem nova, não o engine binário legado).
- Migrations versionadas.
- Padrão **Controller → Service → Repository**, introduzido pelo módulo de referência
  `example`:
  - **Repository** fala com o Prisma e mapeia erros;
  - **Service** contém regra de negócio e trafega entidades;
  - **Controller** monta os response DTOs.

## 8. Convenção de Response DTOs + desacoplamento

- **Response DTOs construídos no controller**; service/repository trafegam entidades
  Prisma. Desacopla a camada de transporte da regra de negócio.

## 9. Tratamento de erros em duas camadas

- **`handlePrismaError`** (repositório) — mapeia códigos do Prisma (P2002 unique,
  P2003 FK, P2025 not found, etc.) para respostas HTTP seguras, **logando a causa real
  no servidor mas devolvendo mensagem genérica ao cliente** (não vaza schema/detalhe
  interno).
- **`rethrowAsHttpException`** (service) — adiciona contexto preservando o status HTTP
  original.
- Documentado no **ADR-0006**.

## 10. Autenticação JWT global "secure by default"

- Módulo `auth` completo: `AuthService`, `JwtStrategy` (Passport), `JwtAuthGuard`,
  decorator `@Public()` e DTOs.
- **`JwtAuthGuard` registrado como `APP_GUARD` global** — todas as rotas são protegidas
  por padrão; o *opt-out* é explícito via `@Public()` (apenas `/auth/login`). Postura
  "secure by default" em vez de "esquecer de proteger um endpoint".
- Credencial estática via env + JWT assinado (escopo proposital para o desafio).
- Documentado no **ADR-0007**.

## 11. Validação de variáveis de ambiente em build-time

- `ConfigModule.forRoot({ validate })` com uma classe `EnvironmentVariables`
  (`class-validator`) — **a aplicação se recusa a subir** se faltar/estiver inválida
  qualquer env (`DATABASE_URL`, `JWT_SECRET`, `AUTH_*`, `PORT`, `NODE_ENV`).
  Fail-fast em vez de quebrar em runtime.

## 12. Testes unitários

Cobertura nas peças críticas construídas:

- `rethrowAsHttpException`
- `handlePrismaError` (mapeamento de cada código Prisma)
- `ExampleService` (incluindo 404 e wrapping de erros)
- `AuthService` (credencial válida/inválida)

## 13. Tooling de qualidade

- ESLint + Prettier configurados; scripts `lint` / `lint:fix` / `format`.
- `tsconfig`, `nest-cli.json` e configs de VS Code ajustados.

---

## Resumo de uma frase

> Não é um `nest new`. É uma fundação de produção: ambiente 100% containerizado com
> zero dependências locais, Postgres orquestrado com healthcheck, Prisma 7 em
> arquitetura Controller→Service→Repository, autenticação JWT *secure-by-default*,
> validação de env em fail-fast, error-handling em duas camadas que não vaza detalhe
> interno, logging estruturado pronto para observabilidade, e 7 ADRs documentando
> inclusive o que foi decidido **não** construir e por quê.
