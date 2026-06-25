# Desafio BYOR - API de Gestão de Estoque

Este projeto é um case para o desafio técnico BYOR da Infleet.

O projeto consiste em uma API REST que registra movimentos de estoque dentro de uma modelagem simplificada com caráter de POC.

A API permite registrar e operar itens, locais e movimentos de estoque, assim como calcular dinamicamente a posição de estoque (_quantas unidades do item X estão no estoque Y_) de itens e locais de estoque.


## Stack

- **Docker**
- **NestJS 11** + **TypeScript**
- **Prisma 7** sobre **PostgreSQL**
- **Jest** (testes unitários)
- **Swagger/OpenAPI** (documentação interativa)
- **Pino** (logs estruturados)


## Como rodar o projeto

O projeto é 100% dockerizado. Para subir o ambiente, basta rodar os seguintes comandos no diretório do repositório:

1. Copiar as variáveis de ambiente do arquivo de exemplo:
```bash
cp .env.example .env
```

2. Subir os containers do projeto:
```bash
docker compose up
```


Isso builda a API, sobe o PostgreSQL, aplica migrações, popula dados de
exemplo e serve a aplicação.

Uma vez carregado, a API pode ser acessada nas seguintes URLs:

- **API** → http://localhost:3000
- **Documentação no Swagger** → http://localhost:3000/swagger
- **PostgreSQL** → postgresql://postgres:postgres@localhost:5432/postgres 


## Autenticação
A API é protegida via autenticação JWT. Para obter um token de autenticação, utilize a seguinte rota e credenciais:
```
http://localhost:3000/auth/login
username: admin
password: admin
```
Caso queira acessar o banco de dados diretamente pela sua ferramenta de escolha, o mesmo estará acessível em:

```
postgresql://postgres:postgres@localhost:5432/postgres
username: postgres
password: postgres
```

## Ambiente de desenvolvimento via DevContainers

Além da build principal, o projeto também conta com um ambiente de desenvolvimento via [DevContainers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers), extensão do VSCode para desenvolvimento em ambiente dockerizado.

Uma vez no container, você pode operar o ambiente de desenvolvimento com alguns comandos:

```bash
npm run start:dev   # API em watch mode
npm run seed        # popula dados de exemplo
npm test            # testes unitários
npm run lint        # lint
npm run lint:fix    # lint fix
```

Caso prefira acessar o ambiente de desenvolvimento sem o DevContainers, a build de desenvolvimento pode ser construída via Docker:

```bash
docker compose -f docker-compose.dev.yml up -d
```

Em seguida, acesse o shell do container para operar o ambiente com os mesmos comandos acima (`npm run start:dev`, `npm run seed`, etc.):

```bash
docker compose -f docker-compose.dev.yml exec app sh
```

## Modelo de domínio

Neste projeto, foram utilizadas três entidades do banco para representar uma modelagem simplificada de um domínio de estoque, com operações fundamentais básicas em qualquer sistema de estoque:

- **Itens de estoque**, representados pela tabela `StorageItem`
- **Locais de estoque**, representados pela tabela `StorageLocation`
- **Movimentos de estoque**, representados pela tabela `StorageMovement`

![Diagrama do modelo de dados](.docs/img/image.png)

Cada movimento representa a circulação de um único item com uma dada quantidade, transitando entre locais de estoque através de três tipos de movimentação:

- **Inbound**: Entrada de itens em um local de estoque, vindos de um ambiente externo ao sistema (_ex.: compra de material_).
- **Outbound**: Saída de itens de um local de estoque, para um ambiente externo (_ex: venda de material_).
- **Transfer**: Transferência de itens entre dois locais de estoque registrados no sistema.

Além dessas entidades, há também o cálculo dinâmico da **posição de estoque** de itens e locais, inferida por agregação sobre todos os movimentos de estoque registrados, sem representação direta no banco de dados.

## Endpoints principais

Segue abaixo uma lista das rotas expostas no projeto. Para mais detalhes, acesse a [documentação no Swagger](http://localhost:3000/swagger/).
```
Auth
POST /auth/login

StorageItem
GET /storage-items
POST /storage-items
GET /storage-items/sku/{sku}
GET /storage-items/{id}
PATCH /storage-items/{id}

StorageLocation
GET /storage-locations
POST /storage-locations
GET /storage-locations/code/{code}
GET /storage-locations/{id}
PATCH /storage-locations/{id}

StorageMovement
GET /storage-movements
POST /storage-movements/inbound
POST /storage-movements/outbound
POST /storage-movements/transfer
GET /storage-movements/{id}

StoragePosition
GET /storage-positions/items
GET /storage-positions/items/{itemId}
GET /storage-positions/locations
GET /storage-positions/locations/{locationId}
```