import { directionSchema, type MetricTrend, type TrendPoint } from "@bluehealth/shared";
import type { HealthMetric, MetricEntry } from "../../generated/prisma/client";
import { computeColorStatus } from "../entries/entries.service";
import * as trendsRepo from "./trends.repository";

type EntryWithMetric = MetricEntry & { metric: HealthMetric };

interface MetricBucket {
  metric: HealthMetric;
  byDay: Map<string, number[]>;
  latest: EntryWithMetric;
}

export function buildTrend(
  entries: EntryWithMetric[],
  anchorDate: Date,
): MetricTrend[] {
  const dateRange: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(
      Date.UTC(
        anchorDate.getUTCFullYear(),
        anchorDate.getUTCMonth(),
        anchorDate.getUTCDate() - i,
      ),
    );
    dateRange.push(date.toISOString().split("T")[0]);
  }

  const metricBuckets = new Map<string, MetricBucket>();

  for (const entry of entries) {
    const { metricId } = entry;
    const dateKey = entry.loggedAt.toISOString().split("T")[0];

    let bucket = metricBuckets.get(metricId);
    if (!bucket) {
      bucket = { metric: entry.metric, byDay: new Map(), latest: entry };
      metricBuckets.set(metricId, bucket);
    }

    const values = bucket.byDay.get(dateKey);
    if (values) {
      values.push(entry.value);
    } else {
      bucket.byDay.set(dateKey, [entry.value]);
    }

    if (entry.loggedAt > bucket.latest.loggedAt) {
      bucket.latest = entry;
    }
  }

  const results: MetricTrend[] = [];

  for (const [metricId, bucket] of metricBuckets) {
    const points: TrendPoint[] = dateRange.map((date) => {
      const values = bucket.byDay.get(date);
      if (!values) return { date, avg: null };
      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      return { date, avg: Math.round(avg * 100) / 100 };
    });

    results.push({
      metricId,
      metricName: bucket.metric.name,
      unit: bucket.metric.unit,
      direction: directionSchema.parse(bucket.metric.direction),
      latestColorStatus: computeColorStatus(
        bucket.latest.value,
        bucket.latest.metric,
      ),
      points,
    });
  }

  return results;
}

export async function getTrend(dateStr: string): Promise<MetricTrend[]> {
  const anchor = new Date(dateStr);
  const start = new Date(
    Date.UTC(
      anchor.getUTCFullYear(),
      anchor.getUTCMonth(),
      anchor.getUTCDate() - 6,
    ),
  );
  const end = new Date(
    Date.UTC(
      anchor.getUTCFullYear(),
      anchor.getUTCMonth(),
      anchor.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );

  const entries = await trendsRepo.findByDateRange(start, end);
  return buildTrend(entries, anchor);
}
