# Infleet — Storage Management API

NestJS REST API for inventory management: register stock movements (inbound,
outbound, transfer) over an append-only ledger and query derived stock positions.

Domain rules and design decisions live in [`.docs/business-rules.md`](.docs/business-rules.md).

## Run it (Docker)

Requires only Docker. One-time env setup, then a single command:

```bash
cp .env.example .env
docker compose up --build
```

This builds the API, starts PostgreSQL, applies migrations, seeds sample data, and
serves the API. When it's up:

- **API**: http://localhost:3000
- **Swagger UI**: http://localhost:3000/swagger

The seed loads two locations (`WH-001`, `STORE-001`), two items (`SKU-001` Widget,
`SKU-002` Gadget) and a few movements, so the position endpoints return data
immediately. Seeding is idempotent and controlled by `SEED_ON_START` (set in
`docker-compose.yml`); migrations always run on boot.

## Key endpoints

- `POST /storage-items`, `POST /storage-locations` — register items / locations
- `POST /storage-movements/{inbound|outbound|transfer}` — record a movement
- `GET /storage-positions/items/:itemId` — an item's position across all locations
- `GET /storage-positions/locations/:locationId` — a location's position across all items
- `GET /storage-positions/items` · `GET /storage-positions/locations` — full snapshots

## Authentication

Auth is JWT-based. Get a token, then send it as `Authorization: Bearer <token>`
(or use **Authorize** in Swagger):

```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin"}'
```

Credentials come from `.env` (`AUTH_USERNAME` / `AUTH_PASSWORD`).

## Development (Dev Container)

Day-to-day development runs inside a VS Code Dev Container (hot reload, full toolchain):

1. Open the project in VS Code → `Dev Containers: Reopen in Container` (uses
   `docker-compose.dev.yml`).
2. In the container terminal:

```bash
npm run start:dev   # watch mode
npm run seed        # populate sample data
npm test            # unit tests
npm run lint
```

## Tests

```bash
npm test            # unit
npm run test:cov    # coverage
```
