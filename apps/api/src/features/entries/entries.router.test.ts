import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Direction, ColorStatus } from "@bluehealth/shared";
import request from "supertest";
import { createTestApp, resetDb, disconnectDb } from "../../lib/testApp";

const app = createTestApp();

let metricId: string;

describe("entries router", () => {
  beforeAll(async () => {
    await resetDb();

    const res = await request(app).post("/metrics").send({
      name: "Test",
      unit: "kg",
      thresholdRed: 1,
      thresholdYellow: 1.5,
      thresholdGreen: 2,
      direction: Direction.HIGHER_IS_BETTER,
    });

    metricId = res.body.id;
  });

  afterAll(async () => {
    await resetDb();
    await disconnectDb();
  });

  it("POST /entries creates entry with colorStatus green for value above green threshold", async () => {
    const res = await request(app)
      .post("/entries")
      .send({ metricId, value: 2.5 });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("colorStatus", ColorStatus.GREEN);
    expect(res.body).toHaveProperty("metric");
  });

  it("POST /entries returns 400 with missing metricId", async () => {
    const res = await request(app).post("/entries").send({ value: 1.0 });

    expect(res.status).toBe(400);
  });

  it("GET /entries/daily returns entries for today with colorStatus", async () => {
    const today = new Date().toISOString().split("T")[0];
    const res = await request(app).get(`/entries/daily?date=${today}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty("colorStatus");
  });

  it("GET /entries/daily returns 400 without date param", async () => {
    const res = await request(app).get("/entries/daily");

    expect(res.status).toBe(400);
  });
});
