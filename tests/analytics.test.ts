import { computeTrend, computeRollingAverage, computeStreak, computePearsonCorrelation } from "@/engine/analytics/metrics/common";
import { analyzeSleep } from "@/engine/analytics/metrics/sleep-analysis";
import { analyzeWeightTrend } from "@/engine/analytics/metrics/weight-trend";

describe("Analytics Engine", () => {
  describe("computeTrend", () => {
    test("detects upward trend", () => {
      const r = computeTrend([70, 71, 72, 73, 74], ["day1", "day2", "day3", "day4", "day5"]);
      expect(r.direction).toBe("up");
      expect(r.change).toBeGreaterThan(0);
    });

    test("detects stable", () => {
      const r = computeTrend([72, 72, 72, 72], ["a", "b", "c", "d"]);
      expect(r.direction).toBe("stable");
    });

    test("handles single value", () => {
      const r = computeTrend([72], ["a"]);
      expect(r.current).toBe(72);
    });
  });

  describe("computeStreak", () => {
    test("counts consecutive days", () => {
      const r = computeStreak(["2024-01-05", "2024-01-04", "2024-01-03", "2024-01-01"]);
      expect(r).toBe(3);
    });

    test("returns 0 for empty", () => {
      expect(computeStreak([])).toBe(0);
    });
  });

  describe("computePearsonCorrelation", () => {
    test("perfect positive correlation", () => {
      const r = computePearsonCorrelation([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
      expect(r.strength).toBe("strong");
      expect(r.direction).toBe("positive");
      expect(r.coefficient).toBeCloseTo(1);
    });

    test("no correlation with few points returns none", () => {
      const r = computePearsonCorrelation([1, 2], [2, 1]);
      expect(r.strength).toBe("none");
    });
  });

  describe("analyzeSleep", () => {
    test("calculates averages and debt", () => {
      const r = analyzeSleep([
        { date: "d1", durationMinutes: 420 },
        { date: "d2", durationMinutes: 360, quality: 3 },
        { date: "d3", durationMinutes: 480, quality: 4 },
        { date: "d4", durationMinutes: 300, quality: 2 },
        { date: "d5", durationMinutes: 420, quality: 3 },
      ]);
      expect(r.sevenDayAvg).toBeGreaterThan(0);
      expect(r.sleepDebt).toBeGreaterThan(0);
      expect(r.avgQuality).toBeGreaterThan(2);
    });
  });

  describe("analyzeWeightTrend", () => {
    test("calculates rolling avg and rate", () => {
      const r = analyzeWeightTrend([
        { date: "d1", weightKg: 70 },
        { date: "d2", weightKg: 70.5 },
        { date: "d3", weightKg: 71 },
        { date: "d4", weightKg: 71.5 },
        { date: "d5", weightKg: 72 },
        { date: "d6", weightKg: 72.5 },
        { date: "d7", weightKg: 73 },
        { date: "d8", weightKg: 73.5 },
      ]);
      expect(r.direction).toBe("up");
      expect(r.weeklyRate).toBeGreaterThan(0);
    });
  });
});
