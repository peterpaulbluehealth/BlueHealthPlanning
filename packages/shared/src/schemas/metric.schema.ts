import { z } from "zod";
import { Direction } from "../enums";

export const directionSchema = z.nativeEnum(Direction);

export const createMetricSchema = z.object({
  name: z.string().min(1),
  unit: z.string().min(1),
  thresholdRed: z.number(),
  thresholdYellow: z.number(),
  thresholdGreen: z.number(),
  direction: directionSchema.default(Direction.HIGHER_IS_BETTER),
});

export const metricSchema = createMetricSchema.extend({
  id: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type CreateMetric = z.infer<typeof createMetricSchema>;
export type Metric = z.infer<typeof metricSchema>;
