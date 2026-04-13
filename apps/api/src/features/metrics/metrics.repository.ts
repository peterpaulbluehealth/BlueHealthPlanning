import { prisma } from "../../lib/prisma";
import type { CreateMetric } from "@bluehealth/shared";

export function findAll() {
  return prisma.healthMetric.findMany({ orderBy: { createdAt: "desc" } });
}

export function findById(id: string) {
  return prisma.healthMetric.findUnique({ where: { id } });
}

export function create(data: CreateMetric) {
  return prisma.healthMetric.create({ data });
}

export function remove(id: string) {
  return prisma.healthMetric.delete({ where: { id } });
}
