import { analyticsCache } from "./cache";
import { analyzeWeightTrend } from "./metrics/weight-trend";
import { analyzeSleep } from "./metrics/sleep-analysis";
import { computePearsonCorrelation, computeStreak } from "./metrics/common";
import type { TrendResult, Correlation } from "./types";

export const AnalyticsEngine = {
  async getWeightTrend(
    entries: { date: string; weightKg: number }[]
  ) {
    const cacheKey = "weight_trend";
    const cached = analyticsCache.get<ReturnType<typeof analyzeWeightTrend>>(cacheKey, 3600000);
    if (cached && entries.length > 0) return cached;
    const result = analyzeWeightTrend(entries);
    analyticsCache.set(cacheKey, result);
    return result;
  },

  async getSleepAnalysis(
    entries: { date: string; durationMinutes: number; quality?: number }[]
  ) {
    const cacheKey = "sleep_analysis";
    const cached = analyticsCache.get<ReturnType<typeof analyzeSleep>>(cacheKey, 3600000);
    if (cached && entries.length > 0) return cached;
    const result = analyzeSleep(entries);
    analyticsCache.set(cacheKey, result);
    return result;
  },

  async getCorrelation(
    dataA: number[],
    dataB: number[],
    labelA: string,
    labelB: string
  ): Promise<Correlation> {
    const result = computePearsonCorrelation(dataA, dataB);
    return { ...result, metricA: labelA, metricB: labelB };
  },

  async getStreak(dates: string[]): Promise<number> {
    return computeStreak(dates);
  },

  invalidate(domain: "sleep" | "nutrition" | "workout" | "habits" | "body"): void {
    analyticsCache.invalidate(domain);
  },

  invalidateAll(): void {
    analyticsCache.invalidate();
  },
};
