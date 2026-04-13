import { z } from "zod";
import { metricSchema } from "./metric.schema";

export const colorStatusSchema = z.enum(["green", "yellow", "red"]);

export const createEntrySchema = z.object({
  metricId: z.string().min(1),
  value: z.number(),
  loggedAt: z.coerce.date().optional(),
});

export const entrySchema = createEntrySchema.extend({
  id: z.string(),
  loggedAt: z.coerce.date(),
  createdAt: z.coerce.date(),
});

export const entryWithStatusSchema = entrySchema.extend({
  colorStatus: colorStatusSchema,
  metric: metricSchema,
});

export type ColorStatus = z.infer<typeof colorStatusSchema>;
export type CreateEntry = z.infer<typeof createEntrySchema>;
export type Entry = z.infer<typeof entrySchema>;
export type EntryWithStatus = z.infer<typeof entryWithStatusSchema>;
