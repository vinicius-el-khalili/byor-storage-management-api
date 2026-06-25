# Regras de Negócio — Gestão de Estoque (POC)

> Documento de referência do domínio de estoque. Captura as **entidades**, as
> **regras/invariantes** e as **decisões** (com o que foi descartado e por quê).
> Serve para humanos e para futuras sessões de LLM — **não re-litigar** o que está
> aqui sem motivo novo.
>
> Origem: experiência de produção com estoque integrado a ERP (Omie) na API Bifrost.
> Aqui a posição é trazida **para dentro** da API, mas deliberadamente enxuta.

---

## 1. Propósito

Registrar **movimentos de estoque** (entrada, saída, transferência) e responder
**posição de estoque** por item e local. Regra de negócio mínima, foco em decisões
bem justificadas. É uma POC — simplicidade proporcional ao escopo.

---

## 2. Modelo de dados

Três entidades + um enum (ver `prisma/schema.prisma`):

- **StorageLocation** — onde o estoque fica. `id` (uuid), `code` (único), `name`.
- **StorageItem** — a definição do produto. `id` (uuid), `sku` (único), `name`.
- **StorageMovement** — o registro append-only de movimento. `id` (uuid), `type`,
  `itemId`, `originLocationId?`, `destinationLocationId?`, `quantity`,
  `idempotencyKey` (único).
- **StorageMovementType** — `INBOUND` | `OUTBOUND` | `TRANSFER`.

Todas as tabelas carregam `createdAt`/`updatedAt`.

Um movimento move **um item** (não é documento multi-item) entre uma **origem** e um
**destino**, qualquer um deles podendo ser nulo. O lado `null` representa a **fronteira
do sistema** (o "mundo de fora": fornecedor, cliente, consumo).

---

## 3. Decisões de arquitetura

### 3.1 Posição é derivada, não materializada
Não existe tabela de saldo. A posição é calculada na leitura:

```
posição(item, local) = SUM(quantity onde destination = local)
                     − SUM(quantity onde origin = local)
```

**Trade-off assumido:** paga-se custo de leitura (`SUM`) para comprar simplicidade e
zero risco de divergência saldo↔ledger. No volume de uma POC, `SUM` basta. Materializar
um saldo (projeção mantida transacionalmente) é o **caminho de produção** (§7), não o
estado atual.

A leitura vive no módulo `storagePosition` — um **read model sem entidade própria**
(deriva 100% do ledger), exposto por rotas de consulta (§5).

### 3.2 Movimento é append-only (ledger)
Movimentos **nunca** são editados ou deletados. São a fonte da verdade e a trilha de
auditoria. Correções se fazem com **movimento compensatório** (§6.1).

### 3.3 `type` é denormalização controlada
O `type` é **derivável** da presença de origem/destino, mas é **armazenado de
propósito** — padrão conhecido de ERP (redundância intencional). Ganhos: contrato de
API explícito (o cliente declara a intenção pela rota que escolhe) e âncora de
modelagem. Custo: uma invariante que garante que `type` nunca contradiz origem/destino
(§4.1) — garantida **por construção** nos endpoints por tipo, não por um validador
genérico.

### 3.4 `quantity` é magnitude positiva
A direção vem do `type`/locais (origem subtrai, destino soma), **não** do sinal do
número. Logo `quantity > 0` sempre. Inteiro (sem unidade de medida decimal nesta POC).

---

## 4. Regras de negócio / invariantes

### 4.1 Coerência type ↔ origem/destino

| `type` | origem | destino | Efeito na posição |
|---|---|---|---|
| `INBOUND` | **deve** ser `null` | **obrigatório** | destino **+quantity** |
| `OUTBOUND` | **obrigatório** | **deve** ser `null` | origem **−quantity** |
| `TRANSFER` | **obrigatório** | **obrigatório** (≠ origem) | origem **−**, destino **+** |

Regra única para lembrar: **destino sempre soma, origem sempre subtrai**; o lado `null`
não afeta nenhuma posição.

**Como é garantido (implementação):** não existe um validador genérico de coerência.
Cada tipo tem seu **endpoint/serviço dedicado** (§5) que monta o payload com
`type`/origem/destino fixos — a coerência é **por construção**, não por checagem em
runtime. O cliente nunca informa `type`; ele vem da rota. A única regra cruzada que
ainda precisa de checagem explícita é a do `TRANSFER`: origem ≠ destino → **400**.

### 4.2 Não-negatividade
Uma `OUTBOUND` ou `TRANSFER` **não pode** deixar a posição da **origem** negativa.
Verificado no **serviço de criação**: lê-se a posição atual da origem (via o read model
de posição) e rejeita-se com **409 Conflict** se a operação a tornaria negativa. *(Não é
expressável como `CHECK` no schema, pois a posição é um `SUM` derivado.)*

**Trade-off (POC):** o check e o insert **não são atômicos** — sob concorrência, duas
saídas simultâneas podem ambas passar no check e furar o saldo. Aceito conscientemente
no escopo da POC; a guarda atômica (transação serializável ou saldo materializado) é o
caminho de produção (§8). *(Versão transacional chegou a ser considerada e descartada em
favor da simplicidade — não re-litigar sem motivo novo.)*

### 4.3 quantity positiva
`quantity > 0`. Validado na borda (DTO).

### 4.4 Idempotência
Todo movimento carrega uma `idempotencyKey` única. Reenvio com uma chave **já usada** é
**rejeitado com 409 Conflict** — o movimento original **não** é recriado e **não** é
devolvido.

> **Decisão deliberada (diverge da idempotência clássica):** o padrão "idempotency key"
> normalmente devolve o resultado original no reenvio (replay seguro). Aqui optou-se por
> **rejeitar a duplicata** explicitamente. É o comportamento escolhido para esta API —
> **não re-litigar** (já foi decidido; uma versão anterior deste doc dizia "devolve o
> original", o que **não** reflete mais o código).

A unicidade é garantida pela constraint `unique` no banco; o serviço de criação ainda
faz um pré-check (`findByIdempotencyKey`) para devolver o 409 cedo. O check+insert não é
atômico, mas a constraint é a garantia final.

### 4.5 Integridade referencial
Um movimento só referencia `item` e `local` existentes. Além da FK (que protege o
histórico — item/local referenciado por movimentos não pode ser deletado), o serviço de
criação **pré-verifica** a existência do item e do(s) local(is) e responde **404** com
mensagem clara quando faltam, em vez de deixar a FK estourar. *(Soft-delete via flag
`active` foi simplificado para fora — ver §7.)*

---

## 5. Operações e como mapeiam no modelo

Criação de movimento — **um endpoint por tipo** (a rota define o `type`; §4.1):

| Operação | Endpoint | Como |
|---|---|---|
| Receber (compra, devolução, produção) | `POST /storage-movements/inbound` | `INBOUND` — `dest` = local, `origin` = null |
| Dar saída (venda, consumo, perda) | `POST /storage-movements/outbound` | `OUTBOUND` — `origin` = local, `dest` = null |
| Transferir entre locais | `POST /storage-movements/transfer` | `TRANSFER` — `origin` = A, `dest` = B (registro único) |

Cada criação valida na borda (`quantity > 0`, uuids — §4.3) e no serviço (existência
§4.5, idempotência §4.4, não-negatividade §4.2 para saída/transferência).

Consulta de posição — `SUM` derivado (§3.1), no `StoragePositionController`:

| Consulta | Endpoint |
|---|---|
| Posição de um item em todos os locais | `GET /storage-positions/items/:itemId` |
| Posição de um local com todos os itens | `GET /storage-positions/locations/:locationId` |
| Snapshot por item / por local | `GET /storage-positions/items` · `/storage-positions/locations` |

As consultas incluem **todos** os pares item×local (mesmo com posição `0`) — filtrar é
responsabilidade do cliente.

---

## 6. Operações derivadas (sem tipo dedicado)

### 6.1 Estorno
Não há edição/deleção. Estornar = postar o **movimento inverso**:

| Original | Estorno |
|---|---|
| `INBOUND` dest=A | `OUTBOUND` origin=A, mesma quantidade |
| `OUTBOUND` origin=A | `INBOUND` dest=A, mesma quantidade |
| `TRANSFER` A→B | `TRANSFER` B→A, mesma quantidade |

A capacidade **já existe** no modelo, sem mudança de schema. O estorno passa pela
**mesma checagem de não-negatividade** (§4.2) — então estornar uma entrada cujo estoque
já saiu é **legitimamente rejeitado**. O *link* explícito (`reversalOfId`) e a prevenção
de duplo-estorno foram **adiados** (§7).

### 6.2 Ajuste de inventário (contagem física)
Sem tipo `ADJUSTMENT` dedicado. Um ajuste é um `INBOUND`/`OUTBOUND` do **delta** entre
a contagem física e a posição atual (contou 47, sistema diz 50 → `OUTBOUND` de 3). A
contagem é absoluta na intenção; o movimento registra o delta. Endpoint dedicado de
"ajuste por contagem absoluta" foi **adiado** (§7).

---

## 7. Fora de escopo (adiado conscientemente)

Registrar o que **não** se construiu, com a razão, é parte do julgamento da POC.

| Adiado | Razão |
|---|---|
| **Ciclo de vida do movimento** (PENDING→IN_TRANSIT→COMPLETED) | No Bifrost o movimento era um processo com trânsito; modelar in-transit divide a posição em buckets e triplica a modelagem. **Item #1 a adicionar.** |
| **Saldo materializado** (projeção) | `SUM` derivado basta no volume da POC; materializar é o caminho de produção. |
| **Movimento multi-item** (header + linhas) | Um item por movimento mantém a POC enxuta. |
| **`ADJUSTMENT` dedicado / endpoint de contagem absoluta** | Expressável via `INBOUND`/`OUTBOUND` do delta. |
| **Estorno explícito** (`reversalOfId`, anti-duplo-estorno) | Capacidade já existe via compensação; o link/invariantes agregam pouco no escopo atual. |
| **Soft-delete** (`active`) | FK já protege histórico; flag de inativação fica para depois. |
| **Locais virtuais** (SUPPLIER/CUSTOMER) | `null` na origem/destino já representa a fronteira do sistema. |
| Lote, validade, rastreio serial, custo (FIFO/médio), documento fiscal | Dimensões ortogonais e pesadas; fora do núcleo "registrar movimento e ler posição". |
| Hierarquia de locais, multi-tenant, unidade de medida decimal | Local plano, quantidade inteira bastam. |

---

## 8. Caminho de evolução (produção)

Ordem natural caso a POC vire produto:
1. **Saldo materializado** com disciplina de ledger (projeção mantida na transação,
   reconstruível por `SUM`), quando a leitura de posição pesar.
2. **Ciclo de vida do movimento** (trânsito), com posição em buckets (on-hand /
   incoming / outgoing).
3. **Estorno explícito** com link e prevenção de duplo-estorno.
4. Lote/serial, custo, documento fiscal, conforme o domínio exigir.
