# ADR-0003: Logging Estruturado com Pino

## Contexto
A aplicação precisa de logs para debug, monitoramento e troubleshooting em produção. A escolha do logger afeta observabilidade, performance e integração com ferramentas externas (Datadog, ELK, etc).

## Decisão
Usar Pino (`nestjs-pino`) para logging estruturado em JSON.

## Justificativa
- **Performance**: Pino é um dos loggers mais rápidos em Node.js (impacto mínimo)
- **Estruturado**: Logs em JSON facilitam parsing em ferramentas de observabilidade
- **Pronto para produção**: Padrão em empresas sérias e startups (Datadog, empresas grandes usam)
- **Integração com NestJS**: Suporte nativo via `nestjs-pino`
- **Escalável**: Logs estruturados são essenciais quando você tem microserviços/múltiplas instâncias

## Alternativas Consideradas
- **Logger nativo do NestJS**:
  - Prós: Built-in, sem dependências extras
  - Contras: Logs em texto simples, difícil de parsear, inadequado para observabilidade profissional

- **Pino**:
  - Prós: Estruturado em JSON, padrão em empresas sérias, integração com Datadog/observabilidade
  - Contras: Dependência extra, setup inicial

**Decisão**: Pino, por ser o padrão profissional.

## Consequências
- ✅ Logs estruturados facilitam debugging
- ✅ Pronto para integração com Datadog/ELK/CloudWatch
- ✅ Performance excelente
- ✅ Facilita rastreamento de requests (correlationId, user context, etc)
- ❌ Setup inicial requer configuração
- ⚠️ Logs em JSON são menos legíveis no terminal (mas ferramentas resolvem isso)

## Status
Aceito
