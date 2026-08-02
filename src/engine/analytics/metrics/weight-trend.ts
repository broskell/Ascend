import { computeTrend } from "./common";
import type { TrendResult } from "../types";

export function analyzeWeightTrend(
  entries: { date: string; weightKg: number }[]
): TrendResult & { sevenDayAvg: number; weeklyRate: number } {
  const weights = entries.map((e) => e.weightKg).filter((w) => w != null);
  const dates = entries.map((e) => e.date);

  const trend = computeTrend(weights, dates);
  const sevenDayAvg =
    weights.length >= 7
      ? weights.slice(-7).reduce((a, b) => a + b, 0) / 7
      : weights.reduce((a, b) => a + b, 0) / weights.length;

  const weeklyRate = weights.length >= 8 ? (weights[weights.length - 1] - weights[weights.length - 8]) / 1 : 0;

  return { ...trend, sevenDayAvg, weeklyRate };
}
