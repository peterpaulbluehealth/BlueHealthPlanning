# ADR 004: computeColorStatus as Pure Function

## Decision

A single exported pure function `computeColorStatus(value, metric)` in `entries.service.ts`. This is the sole place where threshold evaluation happens in the entire application.

## How It Works

- Metrics have a `direction` field: `HIGHER_IS_BETTER` or `LOWER_IS_BETTER`
- For `HIGHER_IS_BETTER`: value >= green is green, >= yellow is yellow, else red
- For `LOWER_IS_BETTER`: value <= green is green, <= yellow is yellow, else red
- Thresholds are normalized with `Math.max`/`Math.min` so yellow is always reachable even if the user enters values in wrong order
- The `thresholdRed` field is stored for display purposes but not used in the evaluation — red is the fallback when value doesn't meet yellow or green

## Why Pure Function

No side effects, trivially testable with mock data, single source of truth. The API computes colorStatus on every entry response — the frontend never evaluates thresholds itself.

## Tradeoff

The model assumes monotonic thresholds — values improve in one direction only. U-shaped metrics like heart rate (both 20 BPM and 200 BPM are dangerous) would need a `RANGE_IS_BETTER` direction with min/max green boundaries. Deliberately scoped out: the common clinical use case (resting HR trending too high) works fine with `LOWER_IS_BETTER`, and adding a third direction would touch the schema, function, tests, and form for an edge case that doesn't justify the complexity in a prototype.
