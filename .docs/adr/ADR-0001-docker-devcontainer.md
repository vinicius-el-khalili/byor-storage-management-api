# ADR-0001: Dev Container 100% Dockerizado

## Contexto
Durante o setup inicial do projeto, precisávamos definir como os desenvolvedores trabalhariam localmente. A decisão tinha implicações para onboarding, consistência entre ambientes e reprodutibilidade de bugs.

## Decisão
Usar Dev Containers com Docker, garantindo que **zero dependências sejam instaladas localmente**. Todo desenvolvimento (Node, npm, git, ferramentas) roda dentro de containers.

## Justificativa
- **Consistência**: Todos os devs rodam a mesma versão de Node, npm, etc
- **Sem "funciona na minha máquina"**: Ambiente de dev = ambiente de prod (em termos de runtime)
- **Onboarding rápido**: Novo dev só precisa instalar Docker, depois clona e abre no VS Code
- **Isolamento**: Nenhuma poluição do sistema local
- **Teste técnico**: Demonstra maturidade técnica em setup profissional

## Alternativas Consideradas
- **Instalar Node localmente permanentemente**:
  - Prós: Setup inicial mais rápido
  - Contras: Viola o objetivo de zero dependências locais, risco de inconsistência entre devs

- **Instalar Node localmente apenas para setup inicial**:
  - Prós: Pragmático para inicializar o projeto
  - Contras: Ainda requer Node localmente (mesmo que temporário), confunde novos devs sobre setup real

## Consequências
- ✅ Ambiente totalmente reproduzível
- ✅ Sem problemas de versão entre devs
- ❌ Requer Docker instalado (mas é a tendência da indústria)
- ❌ Primeira build leva tempo (resolvido com cache)

## Status
Aceito
