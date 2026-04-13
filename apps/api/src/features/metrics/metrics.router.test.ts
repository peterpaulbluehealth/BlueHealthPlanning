import { describe, it, expect, beforeAll, afterAll } from "vitest";
import express from "express";
import request from "supertest";
import { metricsRouter } from "./metrics.router";
import { errorHandler } from "../../lib/errorHandler";
import { prisma } from "../../lib/prisma";

const app = express();
app.use(express.json());
app.use("/metrics", metricsRouter);
app.use(errorHandler);

describe("metrics router", () => {
  beforeAll(async () => {
    await prisma.metricEntry.deleteMany();
    await prisma.healthMetric.deleteMany();
  });

  afterAll(async () => {
    await prisma.metricEntry.deleteMany();
    await prisma.healthMetric.deleteMany();
    await prisma.$disconnect();
  });

  it("POST /metrics creates a metric with valid body", async () => {
    const res = await request(app).post("/metrics").send({
      name: "Test Metric",
      unit: "kg",
      thresholdRed: 1,
      thresholdYellow: 2,
      thresholdGreen: 3,
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("name", "Test Metric");
  });

  it("POST /metrics returns 400 with empty body", async () => {
    const res = await request(app).post("/metrics").send({});

    expect(res.status).toBe(400);
  });

  it("GET /metrics returns array containing created metric", async () => {
    const res = await request(app).get("/metrics");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty("name", "Test Metric");
  });
});
