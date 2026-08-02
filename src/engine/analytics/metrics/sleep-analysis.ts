import { computeTrend, computeRollingAverage } from "./common";
import type { TrendResult } from "../types";

export function analyzeSleep(entries: {
  date: string;
  durationMinutes: number;
  quality?: number;
}[]): {
  durationTrend: TrendResult;
  sevenDayAvg: number;
  fourteenDayAvg: number;
  sleepDebt: number;
  avgQuality: number;
} {
  const durations = entries.map((e) => e.durationMinutes);
  const dates = entries.map((e) => e.date);
  const qualities = entries.filter((e) => e.quality != null).map((e) => e.quality!);

  const durationTrend = computeTrend(durations, dates);
  const rolling = computeRollingAverage(durations, 7);
  const sevenDayAvg = rolling.length > 0 ? rolling[rolling.length - 1] : 0;
  const fourteenDayAvg =
    durations.length > 0 ? durations.slice(-14).reduce((a, b) => a + b, 0) / Math.min(14, durations.length) : 0;

  // Sleep debt: difference from 8h target (480 min)
  const targetMinutes = 480;
  const sleepDebt = Math.max(0, (targetMinutes - fourteenDayAvg) * Math.min(14, durations.length) / 60);

  const avgQuality = qualities.length > 0 ? qualities.reduce((a, b) => a + b, 0) / qualities.length : 0;

  return { durationTrend, sevenDayAvg, fourteenDayAvg, sleepDebt, avgQuality };
}
