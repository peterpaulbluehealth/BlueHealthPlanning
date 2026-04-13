# ADR 001: Technology Stack

## Decision

pnpm workspaces monorepo, Express 5 + TypeScript (tsx for dev), Prisma + SQLite, Vite + React 19, Tailwind v4, Zod.

## Why

- **SQLite**: Zero infrastructure for reviewers — `pnpm --filter=api db:migrate` and done. No Docker, no database server.
- **Express**: Minimal, universally readable. No framework magic to decode during review.
- **tsx**: esbuild-powered, instant restart on file change. No compile step during development.
- **Vite**: Fast HMR, no SSR complexity. Client-only prototype doesn't need Next.js.
- **Zod**: TypeScript-first schemas shared across API (runtime validation) and web (form validation). Types derived via `z.infer<>`.
- **Tailwind v4**: Utility-first CSS with zero config. Theme tokens via `@theme` directive.

## Rejected Alternatives

- **Next.js**: SSR overhead for a local prototype.
- **PostgreSQL**: Reviewer setup friction.
- **GraphQL**: Two entities don't justify the schema ceremony.
- **React Query**: Native fetch + simple state is sufficient for a single-user prototype.
