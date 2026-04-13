import { prisma } from "../../lib/prisma";
import type { CreateEntry } from "@bluehealth/shared";

// Single-user daily scope; no pagination needed
const MAX_DAILY_ENTRIES = 20;

export function findByDate(date: string) {
  const currentDate = new Date(date);
  const startOfDay = new Date(
    Date.UTC(
      currentDate.getUTCFullYear(),
      currentDate.getUTCMonth(),
      currentDate.getUTCDate(),
    ),
  );
  const endOfDay = new Date(
    Date.UTC(
      currentDate.getUTCFullYear(),
      currentDate.getUTCMonth(),
      currentDate.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );

  return prisma.metricEntry.findMany({
    where: { loggedAt: { gte: startOfDay, lte: endOfDay } },
    include: { metric: true },
    orderBy: [{ loggedAt: "desc" }, { createdAt: "desc" }],
    take: MAX_DAILY_ENTRIES,
  });
}

export function create(data: CreateEntry) {
  return prisma.metricEntry.create({
    data: {
      metricId: data.metricId,
      value: data.value,
      loggedAt: data.loggedAt ?? new Date(),
    },
    include: { metric: true },
  });
}

export function findById(id: string) {
  return prisma.metricEntry.findUnique({
    where: { id },
    include: { metric: true },
  });
}

export function remove(id: string) {
  return prisma.metricEntry.delete({ where: { id } });
}
