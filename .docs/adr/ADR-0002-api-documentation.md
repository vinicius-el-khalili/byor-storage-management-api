# ADR-0002: Documentação de API com Swagger

## Contexto
A API precisa de documentação clara e interativa. Sem documentação, clientes da API (frontend, mobile, terceiros) têm dificuldade em integrar. Documentação manual fica desatualizada rapidamente.

## Decisão
Usar Swagger (OpenAPI 3.0) via `@nestjs/swagger` + `swagger-ui-express` para gerar documentação automática e interativa.

## Justificativa
- **Automática**: Documentação é gerada direto do código, fica sempre sincronizada
- **Interativa**: UI permite testar endpoints diretamente (não precisa de Postman/curl)
- **Padrão da indústria**: OpenAPI é o padrão para documentação REST
- **Integração nativa**: NestJS tem suporte built-in, setup trivial

## Alternativas Consideradas
Swagger é o padrão consolidado para documentação de APIs REST em NestJS. Não houve alternativas reais consideradas — é a escolha óbvia dada a stack escolhida.

## Consequências
- ✅ Documentação sempre sincronizada com código
- ✅ Clientes conseguem testar API sem ferramentas extras
- ✅ Setup simples, maintível
- ❌ Requer anotar controllers/DTOs com decoradores (`@ApiProperty`, etc)
- ⚠️ Swagger UI fica em `/api/docs` (considerar segurança em produção)

## Status
Aceito
