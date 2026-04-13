import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { createTestApp, resetDb, disconnectDb } from "../../lib/testApp";

const app = createTestApp();

describe("metrics router", () => {
  beforeAll(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await resetDb();
    await disconnectDb();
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
