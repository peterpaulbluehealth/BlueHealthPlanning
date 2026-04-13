# ADR 005: 7-Day Sparkline as Extension Choice

## Decision

Of the many extension options suggested in the challenge brief (AI coach, notifications, real-time sync, wearable integration, richer visualizations), implement a 7-day trend sparkline per metric.

## Why

- Fits the 3-hour budget — ~30 min for a new API trend endpoint + SVG component
- Meaningful UX — transforms the app from "today's snapshot" to "this week's trajectory"
- Zero external dependencies — 60 lines of inline SVG, no chart library
- Full-stack — new API feature (aggregation query + shared Zod types), frontend visualization
- Follows existing patterns — same Repository / Service / Router layers as metrics and entries

## How It Works

- `GET /trends?date=YYYY-MM-DD` returns a `MetricTrend[]` — one entry per metric that has data in the 7-day window ending on `date`
- Each `MetricTrend` contains 7 `TrendPoint` objects (oldest → newest) with `date` and `avg` (daily average, or `null` for no-data days)
- The `Sparkline` component renders a pure inline SVG polyline, colored by the metric's latest `ColorStatus`, with gap handling for null days
- Lives in its own `features/trends/` domain (repository, service, router) to keep separation clean

## Rejected Alternatives

- **AI coach**: requires LLM API key, external dependency, non-deterministic output — impressive but risky in a time-boxed challenge
- **Notifications**: needs scheduling infrastructure, prototype has no persistence for notification state
- **Real-time sync**: WebSocket adds server complexity for a single-user prototype
- **3rd-party integrations**: scope creep, requires API keys and external accounts
