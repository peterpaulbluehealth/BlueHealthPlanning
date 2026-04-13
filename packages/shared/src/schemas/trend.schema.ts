import { z } from "zod";
import { directionSchema } from "./metric.schema";
import { colorStatusSchema } from "./entry.schema";

export const trendPointSchema = z.object({
  date: z.string(),
  avg: z.number().nullable(),
});

export const metricTrendSchema = z.object({
  metricId: z.string(),
  metricName: z.string(),
  unit: z.string(),
  direction: directionSchema,
  latestColorStatus: colorStatusSchema.nullable(),
  points: z.array(trendPointSchema),
});

export type TrendPoint = z.infer<typeof trendPointSchema>;
export type MetricTrend = z.infer<typeof metricTrendSchema>;
