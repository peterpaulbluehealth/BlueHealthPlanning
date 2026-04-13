import express from "express";
import { metricsRouter } from "../features/metrics/metrics.router";
import { entriesRouter } from "../features/entries/entries.router";
import { trendsRouter } from "../features/trends/trends.router";
import { errorHandler } from "./errorHandler";
import { prisma } from "./prisma";

export function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/metrics", metricsRouter);
  app.use("/entries", entriesRouter);
  app.use("/trends", trendsRouter);
  app.use(errorHandler);
  return app;
}

export async function resetDb() {
  await prisma.metricEntry.deleteMany();
  await prisma.healthMetric.deleteMany();
}

export async function disconnectDb() {
  await prisma.$disconnect();
}
