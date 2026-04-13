# CLAUDE.md

## Stack

| Layer      | Choice               |
| ---------- | -------------------- |
| Monorepo   | pnpm workspaces      |
| Backend    | Express + TypeScript |
| API        | REST                 |
| ORM        | Prisma + SQLite      |
| Frontend   | Vite + React         |
| Styling    | Tailwind v4          |
| Validation | Zod                  |

## Rules

- Prisma calls only in *.repository.ts files
- Business logic only in *.service.ts files
- Routers are thin — call services, return results
- Data fetching only in custom hook files (use*.ts)
- Components are presentational only
- No any types
- No console.log in committed code (console.info for server startup is OK)

## Do not touch without asking

- Prisma schema
- Service layer business logic

## Commit format

feat(scope): description
chore(scope): description
fix(scope): description
docs(scope): description
test(scope): description

## Never generate

- Prisma calls outside repositories
- Business logic inside routers
- env.ts or environment validation files (use process.env directly)
