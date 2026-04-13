import { describe, it, expect } from "vitest";
import { Direction, ColorStatus } from "@bluehealth/shared";
import type { HealthMetric, MetricEntry } from "../../generated/prisma/client";
import { buildTrend } from "./trends.service";

type EntryWithMetric = MetricEntry & { metric: HealthMetric };

const now = new Date();

function buildMetric(overrides: Partial<HealthMetric> = {}): HealthMetric {
  return {
    id: "metric-1",
    name: "Steps",
    unit: "steps",
    thresholdRed: 3000,
    thresholdYellow: 5000,
    thresholdGreen: 8000,
    direction: Direction.HIGHER_IS_BETTER,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function buildEntry(
  metric: HealthMetric,
  value: number,
  loggedAt: Date,
  id = "entry-" + Math.random().toString(36).slice(2),
): EntryWithMetric {
  return {
    id,
    metricId: metric.id,
    value,
    loggedAt,
    createdAt: loggedAt,
    metric,
  };
}

function utcDate(daysAgo: number, anchor: Date): Date {
  return new Date(
    Date.UTC(
      anchor.getUTCFullYear(),
      anchor.getUTCMonth(),
      anchor.getUTCDate() - daysAgo,
      12,
    ),
  );
}

describe("buildTrend", () => {
  const anchor = new Date("2026-04-13T00:00:00Z");
  const metric = buildMetric();

  it("returns empty array when no entries", () => {
    expect(buildTrend([], anchor)).toEqual([]);
  });

  it("builds 7 trend points with nulls for missing days", () => {
    const entries: EntryWithMetric[] = [
      buildEntry(metric, 10000, utcDate(0, anchor)),
    ];

    const [trend] = buildTrend(entries, anchor);
    expect(trend.points).toHaveLength(7);
    expect(trend.points[6]).toEqual({ date: "2026-04-13", avg: 10000 });
    expect(trend.points[0].avg).toBeNull();
  });

  it("computes daily averages when multiple entries per day", () => {
    const entries: EntryWithMetric[] = [
      buildEntry(metric, 6000, utcDate(0, anchor), "e1"),
      buildEntry(metric, 10000, utcDate(0, anchor), "e2"),
    ];

    const [trend] = buildTrend(entries, anchor);
    expect(trend.points[6].avg).toBe(8000);
  });

  it("groups by metric and computes latestColorStatus", () => {
    const metric2 = buildMetric({
      id: "metric-2",
      name: "Weight",
      unit: "kg",
      direction: Direction.LOWER_IS_BETTER,
      thresholdGreen: 70,
      thresholdYellow: 80,
      thresholdRed: 90,
    });

    const entries: EntryWithMetric[] = [
      buildEntry(metric, 9000, utcDate(1, anchor)),
      buildEntry(metric2, 75, utcDate(0, anchor)),
    ];

    const trends = buildTrend(entries, anchor);
    expect(trends).toHaveLength(2);

    const stepsTrend = trends.find((t) => t.metricId === "metric-1")!;
    expect(stepsTrend.latestColorStatus).toBe(ColorStatus.GREEN);

    const weightTrend = trends.find((t) => t.metricId === "metric-2")!;
    expect(weightTrend.latestColorStatus).toBe(ColorStatus.YELLOW);
  });

  it("rounds averages to 2 decimal places", () => {
    const entries: EntryWithMetric[] = [
      buildEntry(metric, 1, utcDate(0, anchor), "e1"),
      buildEntry(metric, 2, utcDate(0, anchor), "e2"),
      buildEntry(metric, 3, utcDate(0, anchor), "e3"),
    ];

    const [trend] = buildTrend(entries, anchor);
    expect(trend.points[6].avg).toBe(2);
  });

  it("includes metric metadata in response", () => {
    const entries: EntryWithMetric[] = [
      buildEntry(metric, 5000, utcDate(0, anchor)),
    ];

    const [trend] = buildTrend(entries, anchor);
    expect(trend.metricName).toBe("Steps");
    expect(trend.unit).toBe("steps");
    expect(trend.direction).toBe(Direction.HIGHER_IS_BETTER);
  });
});
