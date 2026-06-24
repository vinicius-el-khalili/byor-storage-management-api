# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Infleet** is a NestJS REST API built for a technical assessment. The codebase is designed to be 100% containerized with **zero local dependencies** — all development happens inside Docker via Dev Containers.

## Setup & Development Environment

### Dev Container (Recommended)
The project is configured to run entirely within a Docker container. No Node, npm, or any other dependencies need to be installed locally.

**How to start:**
1. Open the project in VS Code
2. Command Palette: `Dev Containers: Reopen in Container`
3. VS Code will build and initialize the container (first time: ~1-2 minutes)
4. Once ready, use the integrated terminal to run commands

**Under the hood:**
- `Dockerfile`: Installs Node 20 Alpine, dependencies, and Git
- `docker-compose.yml`: Orchestrates the container with stdin/tty for interactive shell
- `.devcontainer/devcontainer.json`: Configures VS Code to connect to the container

All subsequent commands (`npm`, `npm run`, etc.) run inside the container—not on the host.

## Common Commands

All commands run in the container terminal:

```bash
# Start development server (watch mode, hot-reload)
npm run start:dev

# Build TypeScript
npm run build

# Run tests
npm test
npm run test:watch        # Watch mode
npm run test:cov          # With coverage

# Linting & formatting
npm run lint              # Fix ESLint issues
npm run format            # Format with Prettier
```

## Architecture

### Current State
- **Framework**: NestJS 11
- **Language**: TypeScript
- **ORM**: Prisma 7 over PostgreSQL (driver adapter `@prisma/adapter-pg`)
- **Testing**: Jest (configured for unit & e2e tests)
- **Linting**: ESLint + Prettier
- **API Documentation**: Swagger/OpenAPI (via `@nestjs/swagger`)
- **Logging**: Pino with structured JSON logs (via `nestjs-pino`)

### Directory Structure
```
src/
  ├── main.ts              # Entry point (Swagger + global ValidationPipe)
  ├── app.module.ts        # Root module (Pino, Prisma, Example)
  └── modules/
      ├── prisma/          # PrismaService + prisma.errors.ts (handlePrismaError)
      ├── common/          # Shared utils (rethrowAsHttpException)
      └── example/         # Reference CRUD module
          ├── controllers/ # Builds the response DTOs
          ├── services/    # Business logic; returns entities
          ├── repositories/# Prisma access; wraps errors via handlePrismaError
          ├── dtos/        # Request/response DTOs
          └── tests/       # Unit tests (*.spec.ts)
prisma/
  ├── schema.prisma        # Schema
  └── migrations/          # Migration history
.docs/
  └── adr/                 # Architecture Decision Records (ADR-0001 … ADR-0006)
```

Modules follow a **Controller → Service → Repository** layering. New ones can be scaffolded with:
```bash
nest generate <schematic> <name>
# e.g., nest generate service users
```

### API Documentation & Logging

**Swagger UI**: Available at `http://localhost:3000/swagger` during development (disabled in production).

**Structured Logging**: 
- Pino is configured in `app.module.ts` with `LoggerModule.forRoot()`
- In **development**: logs are formatted with `pino-pretty` (colorized, human-readable)
- In **production**: logs output as JSON (suitable for Datadog, ELK, etc.)
- Global `LoggerErrorInterceptor` automatically logs all errors
- Access logs via `Logger` injectable in any service/controller

## Architecture Decision Records (ADRs)

Architectural decisions are documented in `.docs/adr/`. Each ADR captures:
- **Context**: Why the decision was needed
- **Decision**: What was chosen
- **Justification**: Trade-offs and reasoning
- **Consequences**: Implications of the decision

This allows future contributors to understand the "why" behind design choices.

## Implemented Features

The project currently includes:

1. ✅ **Swagger/OpenAPI** — API documentation
2. ✅ **Pino logger** — Structured logging (JSON format, production-ready)
3. ✅ **ValidationPipe** — Global request validation configured
4. ✅ **PostgreSQL + Prisma** — Dockerized PostgreSQL accessed through Prisma 7
5. ✅ **Response DTO Convention** — Response DTOs are constructed in the **controller**; services and repositories deal in Prisma entities
6. ✅ **Error handling** — `handlePrismaError` (repository layer) maps Prisma errors to safe HTTP responses and logs the raw cause; `rethrowAsHttpException` (service layer) adds context while preserving the original status. See ADR-0006.

Next features will be configured in appropriate modules as development progresses.

## Important Notes

- **Port**: Application runs on port 3000 by default
- **NODE_ENV**: Defaults to `development` in docker-compose.yml
- **Package Manager**: npm (not yarn or pnpm)