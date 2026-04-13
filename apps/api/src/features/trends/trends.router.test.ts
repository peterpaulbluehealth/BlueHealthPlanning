import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Direction } from "@bluehealth/shared";
import request from "supertest";
import { createTestApp, resetDb, disconnectDb } from "../../lib/testApp";

const app = createTestApp();

let metricId: string;

describe("trends router", () => {
  beforeAll(async () => {
    await resetDb();

    const metricRes = await request(app).post("/metrics").send({
      name: "Steps",
      unit: "steps",
      thresholdRed: 3000,
      thresholdYellow: 5000,
      thresholdGreen: 8000,
      direction: Direction.HIGHER_IS_BETTER,
    });
    metricId = metricRes.body.id;

    const today = new Date();
    const yesterday = new Date(
      Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() - 1,
        12,
      ),
    );

    await request(app)
      .post("/entries")
      .send({ metricId, value: 9000, loggedAt: today.toISOString() });
    await request(app)
      .post("/entries")
      .send({ metricId, value: 7000, loggedAt: yesterday.toISOString() });
  });

  afterAll(async () => {
    await resetDb();
    await disconnectDb();
  });

  it("GET /trends returns trend data with 7 points per metric", async () => {
    const today = new Date().toISOString().split("T")[0];
    const res = await request(app).get(`/trends?date=${today}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);

    const trend = res.body[0];
    expect(trend).toHaveProperty("metricId", metricId);
    expect(trend).toHaveProperty("metricName", "Steps");
    expect(trend).toHaveProperty("unit", "steps");
    expect(trend).toHaveProperty("latestColorStatus");
    expect(trend.points).toHaveLength(7);
  });

  it("GET /trends returns 400 without date param", async () => {
    const res = await request(app).get("/trends");
    expect(res.status).toBe(400);
  });

  it("GET /trends returns 400 with invalid date", async () => {
    const res = await request(app).get("/trends?date=not-a-date");
    expect(res.status).toBe(400);
  });
});
