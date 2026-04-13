import { prisma } from "../../lib/prisma";

export function findByDateRange(start: Date, end: Date) {
  return prisma.metricEntry.findMany({
    where: { loggedAt: { gte: start, lte: end } },
    include: { metric: true },
    orderBy: [{ loggedAt: "asc" }],
  });
}
