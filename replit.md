# BITERLOGISTICS Platform

## Overview

Full-stack global freight logistics management system. pnpm workspace monorepo with TypeScript.

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: v24
- **API**: Express 5 + Drizzle ORM + PostgreSQL
- **Frontend**: React + Vite + TailwindCSS v4 + wouter + TanStack Query
- **Auth**: JWT (HS256) stored as `biter_token` in localStorage, Zustand store
- **Build**: esbuild (api-server), Vite (frontend)
- **TypeScript**: 5.9 strict

## Architecture

```
artifacts/
  api-server/          # Express 5 API (port 8080, routed at /api)
  freight-platform/    # React + Vite frontend (port 20465, routed at /)
lib/
  db/                  # Drizzle ORM schema + migrations
  api-client-react/    # Generated React Query hooks from OpenAPI spec
```

## Database Tables (PostgreSQL via Drizzle)

### Core
- `users` — JWT auth, roles: admin/dispatcher/shipper/driver
- `companies` — carrier companies (DOT/MC numbers)
- `drivers` — CDL drivers, license tracking
- `vehicles` — fleet vehicles with location
- `trailers` — trailer inventory
- `loads` — freight loads with status tracking
- `customers` — shipper/broker CRM

### Finance & Payments
- `wallet_balances` — user digital wallet (balance + payment code + PIN)
- `wallet_transactions` — all wallet debit/credit history (DB-backed, persistent)
- `escrow_contracts` — DB-backed escrow (replaced in-memory Map)
- `driver_settlements` — driver pay settlements
- `subscriptions` — platform subscription plans
- `fuel_transactions` — fuel card tracking
- `ifta_mileage` — IFTA tax mileage logs

### Operations
- `tracking` — GPS tracking events
- `hos_logs` — Hours of Service (ELD)
- `dvir_reports` — Driver Vehicle Inspection Reports
- `maintenance_orders` — vehicle maintenance
- `tachometer` — tachograph data
- `documents` — freight documents

### System
- `system_settings` — DB-backed key/value store (replaces in-memory vars)
  - `maintenance.enabled` — maintenance mode (survives restarts)
  - `maintenance.message/eta/startedAt/enabledBy`
- `ai_chat` — AI conversation history
- `activity` — activity log

## API Routes

| Path | Description |
|---|---|
| `POST /api/auth/login` | JWT login |
| `POST /api/auth/register` | User registration |
| `GET /api/wallet` | User wallet (balance + txs) |
| `POST /api/wallet/send` | Transfer funds (PIN verified, DB-backed) |
| `POST /api/wallet/refresh-code` | Generate new payment code |
| `GET /api/crypto/wallets` | HD-derived crypto addresses (ETH/BTC/BNB/SOL/XRP/USDT) |
| `GET /api/crypto/prices` | Live prices from CoinGecko (fallback data included) |
| `GET /api/escrow` | List escrow contracts |
| `POST /api/escrow/create` | Create escrow (DB-backed) |
| `POST /api/escrow/:id/claim` | Claim escrow with code |
| `POST /api/escrow/:id/confirm` | Dual-confirm release |
| `GET /api/system/maintenance` | Get maintenance status |
| `PUT /api/system/maintenance` | Toggle maintenance (admin only, DB-backed) |
| `GET /api/admin/stats` | Platform statistics |
| `POST /api/seed/admin-init` | Create admin user if none exists |
| `POST /api/seed` | Seed full demo dataset |

## Admin Credentials

- **Email**: admin@biterlogistics.com
- **Password**: password

## Key Design Decisions

1. **Wallet system**: Moved from localStorage to DB (`wallet_balances` + `wallet_transactions` tables). PIN verified server-side. Peer-to-peer transfers update both sender/receiver.

2. **Escrow system**: Replaced in-memory `Map` with `escrow_contracts` PostgreSQL table. Survives server restarts. Full lifecycle: pending → claimed → awaiting_release → released.

3. **Maintenance mode**: Replaced in-memory object with `system_settings` table. State persists across deployments.

4. **Crypto wallets**: HD wallet derived deterministically from `userId + SECRET` using ethers.js + bip39. Real addresses generated, real prices from CoinGecko (free, no API key). Etherscan balance fetch (public endpoint, no key required).

5. **Auth**: All routes verify JWT. Role-based access (admin sees all escrows, users see own).

## Key Commands

- `pnpm run typecheck` — full typecheck
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/api-spec run codegen` — regenerate hooks from OpenAPI
