# Blue Health — Clinic Staff Planning

Internal operations tool for managing clinic staff schedules, availability, leave, and shift planning.

## Quick Start

**Prerequisites**: Node >= 22, pnpm 10

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 3. Generate Prisma client
pnpm db:generate

# 4. Create SQLite database and apply migrations
pnpm db:migrate

# 5. Start both API and web dev servers
pnpm dev
```

- API: [http://localhost:4000](http://localhost:4000)
- Web: [http://localhost:3000](http://localhost:3000)

`pnpm dev` runs both in parallel. Alternatively, `pnpm dev:api` and `pnpm dev:web` can run in separate terminals.

### Demo Data (optional)

With the dev server running, seed 3 metrics and 7 days of entries for immediate visual testing:

```bash
pnpm generate:mock
```

## Environment Variables

### `apps/api/.env`

| Variable       | Default         | Description                       |
| -------------- | --------------- | --------------------------------- |
| `DATABASE_URL` | `file:./dev.db` | SQLite connection string (Prisma) |
| `PORT`         | `4000`          | API server port                   |
| `NODE_ENV`     | `development`   | Node environment                  |

### `apps/web/.env`

| Variable       | Default                 | Description                           |
| -------------- | ----------------------- | ------------------------------------- |
| `VITE_API_URL` | `http://localhost:4000` | API base URL (used by Vite dev proxy) |

## Stack

| Layer      | Choice                 | Why                                                              |
| ---------- | ---------------------- | ---------------------------------------------------------------- |
| Monorepo   | pnpm workspaces        | Native workspace protocol, fast installs, strict dependency tree |
| Backend    | Express 5 + TypeScript | Minimal, universally readable, no framework magic                |
| API        | REST                   | Two resources, standard CRUD — REST fits naturally               |
| ORM        | Prisma + SQLite        | Zero infrastructure — `db:migrate` and done, no Docker needed    |
| Frontend   | Vite + React 19        | Fast HMR, no SSR complexity for a client-only prototype          |
| Styling    | Tailwind v4            | Utility-first CSS, theme tokens via `@theme` directive           |
| Validation | Zod                    | Shared schemas, TypeScript types via `z.infer<>`                 |

## Architecture

```
apps/
  api/          Express REST API (port 4000)
  web/          Vite + React SPA (port 3000)
packages/
  shared/       Zod schemas shared by both apps (@bluehealth/shared)
docs/
  decisions/    Architecture decision records
  design-system.md
```

### Three-Layer Pattern

Each API feature follows a strict Repository / Service / Router separation:

- **Repository** (`*.repository.ts`): Prisma calls only. No business logic.
- **Service** (`*.service.ts`): Business logic, Zod validation, error handling.
- **Router** (`*.router.ts`): HTTP concerns only. Parses request, calls service, sends response.

The core domain rule is `computeColorStatus()` in `entries.service.ts` — a pure function that evaluates a metric value against directional thresholds and returns `green`, `yellow`, or `red`. The API computes this on every entry response; the frontend never evaluates thresholds itself.

### Error Handling

A typed `AppError` class carries HTTP status + error code. Factory helpers (`errors.notFound`, `errors.badRequest`, `errors.internal`) keep services readable. The central `errorHandler` middleware discriminates three cases: `AppError` (domain errors to structured JSON), `ZodError` (validation failures to 400 with issues), and unknown errors (500 with generic message). Routers only catch and forward via `next(err)`.

### Vite Proxy

The dev server proxies `/api/`\* to Express, rewriting the prefix — avoids CORS in development and mirrors a production reverse-proxy setup. The frontend uses relative `/api/...` paths everywhere.

## Design

The UI theme was reverse-engineered from app.bluehealth.co — warm cream backgrounds, mint-tinted cards, steel-blue metadata, and pill-shaped geometry. All colors are defined as CSS custom properties via Tailwind v4's `@theme` directive. See [docs/design-system.md](docs/design-system.md) for the full token extraction.

## Key Decisions

| ADR                                               | Title                | Summary                                                              |
| ------------------------------------------------- | -------------------- | -------------------------------------------------------------------- |
| [001](docs/decisions/001-stack.md)                | Technology Stack     | Why pnpm + Express + Prisma/SQLite + Vite/React + Tailwind + Zod     |
| [002](docs/decisions/002-shared-schemas.md)       | Shared Zod Schemas   | Single source of truth for domain contracts via `@bluehealth/shared` |
| [003](docs/decisions/003-layered-features.md)     | Layered Features     | Repository / Service / Router separation with typed error handling   |
| [004](docs/decisions/004-threshold-evaluation.md) | Threshold Evaluation | `computeColorStatus` as a pure function with directional thresholds  |
| [005](docs/decisions/005-sparkline-extension.md)  | 7-Day Sparkline      | Inline SVG trend sparkline per metric — zero-dependency extension    |

## Extensions

### 7-Day Sparkline ([ADR 005](docs/decisions/005-sparkline-extension.md))

Each metric in the Daily View shows a 7-day trend sparkline — a pure inline SVG polyline with no chart library. The `GET /trends?date=` endpoint aggregates entries into daily averages per metric, returning 7 data points (null for days with no entries). The sparkline stroke color reflects the metric's latest `ColorStatus` (green/yellow/red). Lives in its own `features/trends/` domain following the same Repository / Service / Router pattern.

## What I'd Build Next

- AI Coach - use trend metrics to show tips
- Authentication + per-user metric ownership via JWT middleware
- Wearable integration (Apple Health, Garmin) via an adapter pattern
- FHIR-compatible data export for health record interoperability
- PostgreSQL migration and production deployment on GCP
