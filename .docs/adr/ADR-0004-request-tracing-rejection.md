# ADR-0004: Rejeitar Request Tracing com Context Storage

## Contexto

Durante a implementação de logging estruturado com Pino, identificamos a necessidade de rastrear requisições entre múltiplas camadas (controllers, services, middlewares) adicionando `request_id`, `trace_id`, e `user_id` automaticamente em todos os logs.

A solução técnica seria usar **AsyncLocalStorage** (Node.js nativo) ou `cls-hooked` para armazenar contexto por requisição, permitindo acessar o logger (com fields pré-configurados) de qualquer lugar da aplicação sem passar como parâmetro.

## Decisão

**Rejeitamos a implementação de request tracing por enquanto.**

## Justificativa

### Valor
- ✅ **Alto**: Essencial para observabilidade em produção
- ✅ Fundamental para correlacionar logs entre serviços (microserviços futuros)
- ✅ Padrão profissional em startups/grandes empresas

### Esforço
- ❌ **Alto**: 
  - Criar serviço de contexto (AsyncLocalStorage)
  - Implementar middleware de inicialização
  - Adaptar todos os serviços para usar
  - Testes para garantir isolamento de contexto por request
  
### Trade-off: Valor vs. Complexidade
- Para um **showcase/MVP**: complexidade desproporcionalmente alta
- Pino já está estruturado e pronto
- Logger simples (sem tracing) é suficiente pra demonstrar logging
- Adição de AsyncLocalStorage adiciona conceito novo sem ganho imediato visível

### Por que agora NÃO
1. Projeto é showcase, não produção
2. Um desenvolvedor pode entender Pino sem tracing
3. Request tracing fica claro em fase de **observabilidade em escala** (quando tiver múltiplos serviços)

## Quando Reconsiderar

✅ **Reconsiderar quando:**
- Projeto migrar para microserviços
- Integração com Datadog/observabilidade acontecer
- Time crescer e precisar debugar requests complexas entre serviços
- Load aumentar e rastrear performance por request virar crítico

## Consequências

- ❌ Logs não têm contexto automático de request_id por camada
- ✅ Logging estruturado básico ainda funciona
- ✅ Implementação futura é simples (adiciona middleware + AsyncLocalStorage)
- ✅ Mantém projeto simples e focado

## Status

**Rejeitado (reconhecível)**

---