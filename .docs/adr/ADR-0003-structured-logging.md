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

## Padrão de Campos Estruturados

Logs JSON seguem convenção de facto acordada pela indústria. Exemplo de log estruturado:

```json
{
  "timestamp": "2026-06-23T10:30:45.123Z",
  "level": "info",
  "message": "Request recebido",
  "service": "infleet-api",
  "trace_id": "abc-123-xyz",
  "request_id": "req-456",
  "user_id": "user-789",
  "endpoint": "/api/users",
  "method": "POST",
  "status_code": 200,
  "duration_ms": 45
}
```

### Campos Padrão (convenção de facto)
- `timestamp`: Data/hora do evento
- `level`: Severidade (DEBUG, INFO, WARN, ERROR, FATAL)
- `message`: Descrição do evento
- `service`: Nome do serviço que gerou o log
- `trace_id`: ID único para rastrear request entre serviços (distribuído)
- `request_id`: ID da requisição específica (para correlacionar logs)
- Campos contextuais: `user_id`, `endpoint`, `method`, `status_code`, `duration_ms`, etc.

### Ferramentas que entendem esse padrão
- **Datadog**: Integração nativa com Pino + JSON
- **ELK Stack** (Elasticsearch): Parse automático de JSON estruturado
- **AWS CloudWatch**: Logs Insights trabalha melhor com JSON
- **Splunk**: Campos estruturados facilitam buscas
- **Google Cloud Logging**: Reconhece formato JSON padrão

## Importância da Convenção

Sem estrutura padrão, cada serviço cria seu próprio formato → ferramentas de observabilidade não conseguem agregar/correlacionar logs entre serviços. Com padrão:
- ✅ Agregação de logs entre múltiplos serviços
- ✅ Rastreamento de request end-to-end (`trace_id`)
- ✅ Buscas e filtros em ferramentas de observabilidade
- ✅ Alertas baseados em padrões específicos

## Status
Aceito
