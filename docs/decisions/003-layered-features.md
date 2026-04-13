# ADR 003: Repository / Service / Router Pattern

## Decision

Each API feature is organized into three layers:

- **Repository**: Prisma calls only. No business logic, no validation, no error throwing.
- **Service**: Business logic, Zod validation, error handling. Calls repository for data access.
- **Router**: HTTP concerns only. Parses request, calls service, sends response.

## Why

Enforces separation of concerns. Business logic never leaks into routers. Prisma never leaks into services. Each layer is testable in isolation — service tests can mock the repository, router tests use supertest against the full stack.

## Error Handling

A shared `AppError` class (`src/lib/errors.ts`) carries HTTP status + error code. Factory helpers (`errors.notFound`, `errors.badRequest`, `errors.internal`) keep services readable. The central `errorHandler` middleware discriminates `AppError` (domain errors -> structured JSON), `ZodError` (validation -> 400 with issues), and unknown errors (500). Routers only catch and forward via `next(err)`.

## Tradeoff

More files per feature (3 vs 1). For a prototype with two features and ~4 queries each, this is slightly more structure than strictly necessary. But it demonstrates architectural awareness and makes the code immediately navigable.
