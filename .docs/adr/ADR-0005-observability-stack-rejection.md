# ADR-0005: Rejeitar Implementação de Loki + Grafana Agora

## Contexto

Após implementar logging estruturado com Pino, explorar-se-ia adicionar uma **stack de observabilidade local** (Loki + Grafana) para visualizar logs em tempo real, fazer buscas, criar dashboards e alertas.

A stack funcionaria assim:
- **Loki**: Armazena e indexa logs JSON do Pino
- **Grafana**: Interface visual para buscas, dashboards e alertas
- Ambos rodando em containers, acessíveis localmente

## Decisão

**Rejeitamos a implementação de Loki + Grafana agora.**

## Justificativa

### Valor
- ✅ **Alto para produção**: Essencial para observabilidade profissional
- ✅ **Médio para showcase**: Bonito de ver, mas não necessário pra demonstrar logging

### Esforço
- ❌ **Alto**:
  - Adicionar 2 containers ao docker-compose.yml
  - Instalar cliente Pino para enviar logs a Loki (`pino-loki`)
  - Configurar Loki (storage, políticas de retenção)
  - Configurar Grafana (fonte de dados, dashboards iniciais)
  - Testes end-to-end (app → Pino → Loki → Grafana)
  - Documentação de como usar

### Trade-off: Valor vs. Complexidade
- **Para showcase**: 
  - ✅ Logs já são estruturados em JSON (suficiente)
  - ✅ Pino está pronto pra qualquer ferramenta depois
  - ❌ Loki+Grafana adiciona 2 serviços novos (overhead)
  - ❌ Aumenta tempo de setup do projeto
  - ❌ Aumenta consumo de memória/CPU no container
  
- **Suficiente agora**:
  - Logs estruturados no terminal (com pino-pretty em DEV)
  - Fácil de entender logging sem ferramentas extras
  - Stack é agnóstico — Datadog, ELK, Splunk funcionarão depois

### Por que agora NÃO
1. Projeto é showcase, não produção
2. Um desenvolvedor pode entender logs estruturados mesmo sem Loki
3. Loki+Grafana fica claro quando **escalar pra múltiplos serviços/instâncias**
4. Complexidade desnecessária para o caso de uso

## Quando Reconsiderar

✅ **Reconsiderar quando:**
- Projeto virar mais que um showcase (múltiplos serviços)
- Precisar demonstrar observabilidade profissional
- Ter requisito de agregação de logs entre múltiplas instâncias
- Integração com Datadog/ferramenta externa for necessária

## Consequências

- ❌ Sem dashboard visual (logs apenas no terminal/arquivos)
- ❌ Sem buscas estruturadas em logs históricos
- ❌ Sem alertas baseados em padrões de log
- ✅ Setup mais simples (menos containers)
- ✅ Pino já estruturado, pronto pra qualquer ferramenta depois
- ✅ Implementação futura é plug-and-play (instala Loki+Grafana, conecta Pino)

## Status

**Rejeitado (reconhecível)**

---

**Nota:** Pino está estruturado corretamente para JSON. Qualquer ferramenta de observabilidade (Datadog, Loki, ELK, Splunk) funcionaria diretamente quando necessário. Esta é uma decisão de **timing**, não de design.
