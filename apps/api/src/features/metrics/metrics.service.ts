import { createMetricSchema, type CreateMetric } from "@bluehealth/shared";
import * as metricsRepo from "./metrics.repository";
import { errors } from "../../lib/errors";

export function getAll() {
  return metricsRepo.findAll();
}

export async function getById(id: string) {
  const metric = await metricsRepo.findById(id);
  if (!metric) throw errors.notFound("Metric");
  return metric;
}

export async function create(body: CreateMetric) {
  const data = createMetricSchema.parse(body);
  return metricsRepo.create(data);
}

export async function remove(id: string) {
  await getById(id);
  return metricsRepo.remove(id);
}
