# ADR 002: Shared Zod Schemas

## Decision

`packages/shared` as the single source of truth for domain contracts. Zod schemas define both validation rules and TypeScript types. Both apps import as `@bluehealth/shared`.

## Why

Eliminates type drift between frontend and backend. When a field changes in the schema, both apps see the change immediately. No separate interface files to maintain.

## What's in the Package

Metric schemas (create + full), Entry schemas (create + full + withStatus), Direction enum, ColorStatus enum. Types inferred via `z.infer<>`.

## Tradeoff

Breaking schema changes are immediately breaking for both consumers. Acceptable for a 2-app monorepo where both apps are always deployed together.
