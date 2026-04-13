import {
  createEntrySchema,
  ColorStatus,
  Direction,
  type CreateEntry,
} from "@bluehealth/shared";
import type { HealthMetric } from "../../generated/prisma/client";
import * as entriesRepo from "./entries.repository";
import { errors } from "../../lib/errors";

// thresholdRed is intentionally unused — red is the fallback when value doesn't meet yellow or green. See ADR 004.
export function computeColorStatus(
  value: number,
  metric: HealthMetric,
): ColorStatus {
  const { thresholdGreen, thresholdYellow, direction } = metric;
  if (direction === Direction.HIGHER_IS_BETTER) {
    const green = Math.max(thresholdGreen, thresholdYellow);
    const yellow = Math.min(thresholdGreen, thresholdYellow);
    if (value >= green) return ColorStatus.GREEN;
    if (value >= yellow) return ColorStatus.YELLOW;
    return ColorStatus.RED;
  }
  const green = Math.min(thresholdGreen, thresholdYellow);
  const yellow = Math.max(thresholdGreen, thresholdYellow);
  if (value <= green) return ColorStatus.GREEN;
  if (value <= yellow) return ColorStatus.YELLOW;
  return ColorStatus.RED;
}

export async function getDailyView(date: string) {
  const entries = await entriesRepo.findByDate(date);
  return entries.map((entry) => ({
    ...entry,
    colorStatus: computeColorStatus(entry.value, entry.metric),
  }));
}

export async function create(body: CreateEntry) {
  const data = createEntrySchema.parse(body);
  const entry = await entriesRepo.create(data);
  return {
    ...entry,
    colorStatus: computeColorStatus(entry.value, entry.metric),
  };
}

export async function getById(id: string) {
  const entry = await entriesRepo.findById(id);
  if (!entry) throw errors.notFound("Entry");
  return entry;
}

export async function remove(id: string) {
  await getById(id);
  return entriesRepo.remove(id);
}
