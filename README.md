# Lead Collection API

Backend service pro sběr leadů z landing pages. Podporuje více kampaní — každá LP posílá svůj `source` identifikátor.

## Stack

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Deploy: Railway (Docker)

## Lokální vývoj

### 1. Instalace závislostí

```bash
npm install
```

### 2. Nastavení environment variables

```bash
cp .env.example .env
# Upravte hodnoty v .env (zejména DATABASE_URL)
```

### 3. Databáze

Potřebujete běžící PostgreSQL. Spusťte migrace:

```bash
npx prisma migrate dev --name init
```

### 4. Spuštění

```bash
npm run dev
```

Server běží na `http://localhost:3000`.

## API Endpointy

### `GET /api/health`

Healthcheck. Bez autentizace.

### `POST /api/leads`

Vytvoření nového leadu. Vyžaduje `x-api-key` header.

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key" \
  -d '{"name":"Jan Novák","email":"jan@example.com","gdpr_consent":true,"source":"realitni-makleri-0226"}'
```

### `GET /api/leads`

Seznam leadů s filtrováním a stránkováním. Vyžaduje `Authorization: Bearer {ADMIN_API_KEY}`.

Query parametry: `source`, `limit` (default 50, max 500), `offset`, `sort` (`created_at_asc` | `created_at_desc`).

### `GET /api/leads/export`

CSV export leadů. Vyžaduje `Authorization: Bearer {ADMIN_API_KEY}`.

## Environment Variables

| Proměnná | Popis |
|----------|-------|
| `DATABASE_URL` | PostgreSQL connection string |
| `API_KEY` | Klíč pro frontend → backend komunikaci |
| `ADMIN_API_KEY` | Klíč pro admin endpointy |
| `ALLOWED_ORIGIN` | Povolený CORS origin |
| `PORT` | Port serveru (default 3000) |
| `NODE_ENV` | `development` / `production` |

## Deploy na Railway

1. Vytvořte nový projekt na [Railway](https://railway.app)
2. Přidejte PostgreSQL plugin — Railway automaticky nastaví `DATABASE_URL`
3. Propojte GitHub repozitář
4. Nastavte environment variables: `API_KEY`, `ADMIN_API_KEY`, `ALLOWED_ORIGIN`
5. Railway automaticky detekuje `Dockerfile` a provede deploy
6. Migrace se spustí automaticky při startu kontejneru (`prisma migrate deploy`)
