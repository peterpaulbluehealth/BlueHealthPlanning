import { describe, it, expect } from "vitest";
import { Direction, ColorStatus } from "@bluehealth/shared";
import { computeColorStatus } from "./entries.service";
import type { HealthMetric } from "../../generated/prisma/client";

function buildMetric(overrides: Partial<HealthMetric> = {}): HealthMetric {
  const now = new Date();
  return {
    id: "test-metric-id",
    name: "Test Metric",
    unit: "units",
    thresholdRed: 0,
    thresholdYellow: 0,
    thresholdGreen: 0,
    direction: Direction.HIGHER_IS_BETTER,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("computeColorStatus", () => {
  describe("HIGHER_IS_BETTER", () => {
    const metric: HealthMetric = buildMetric({
      direction: Direction.HIGHER_IS_BETTER,
      thresholdGreen: 2,
      thresholdYellow: 1.5,
      thresholdRed: 1,
    });

    it("returns green when value is above green threshold", () => {
      expect(computeColorStatus(2.5, metric)).toBe(ColorStatus.GREEN);
    });

    it("returns green when value is exactly at green boundary", () => {
      expect(computeColorStatus(2.0, metric)).toBe(ColorStatus.GREEN);
    });

    it("returns yellow when value is between yellow and green", () => {
      expect(computeColorStatus(1.7, metric)).toBe(ColorStatus.YELLOW);
    });

    it("returns yellow when value is exactly at yellow boundary", () => {
      expect(computeColorStatus(1.5, metric)).toBe(ColorStatus.YELLOW);
    });

    it("returns red when value is below yellow threshold", () => {
      expect(computeColorStatus(0.8, metric)).toBe(ColorStatus.RED);
    });
  });

  describe("LOWER_IS_BETTER", () => {
    const metric: HealthMetric = buildMetric({
      direction: Direction.LOWER_IS_BETTER,
      thresholdGreen: 60,
      thresholdYellow: 80,
      thresholdRed: 100,
    });

    it("returns green when value is below green threshold", () => {
      expect(computeColorStatus(55, metric)).toBe(ColorStatus.GREEN);
    });

    it("returns green when value is exactly at green boundary", () => {
      expect(computeColorStatus(60, metric)).toBe(ColorStatus.GREEN);
    });

    it("returns yellow when value is between green and yellow", () => {
      expect(computeColorStatus(70, metric)).toBe(ColorStatus.YELLOW);
    });

    it("returns yellow when value is exactly at yellow boundary", () => {
      expect(computeColorStatus(80, metric)).toBe(ColorStatus.YELLOW);
    });

    it("returns red when value is above yellow threshold", () => {
      expect(computeColorStatus(95, metric)).toBe(ColorStatus.RED);
    });
  });
});
