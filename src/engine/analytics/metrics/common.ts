import type { TrendResult, Correlation } from "../types";

export function computeTrend(values: number[], labels: string[]): TrendResult {
  if (values.length < 2) {
    return {
      current: values[0] ?? 0,
      previous: 0,
      change: 0,
      changePercent: 0,
      direction: "stable",
      values,
      labels,
    };
  }

  const current = values[values.length - 1];
  const previous = values[values.length - 2];
  const change = current - previous;
  const changePercent = previous !== 0 ? (change / Math.abs(previous)) * 100 : 0;

  let direction: TrendResult["direction"] = "stable";
  if (changePercent > 1) direction = "up";
  else if (changePercent < -1) direction = "down";

  return { current, previous, change, changePercent, direction, values, labels };
}

export function computeRollingAverage(values: number[], window = 7): number[] {
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = values.slice(start, i + 1);
    result.push(slice.reduce((a, b) => a + b, 0) / slice.length);
  }
  return result;
}

export function computePearsonCorrelation(x: number[], y: number[]): Correlation {
  const n = Math.min(x.length, y.length);
  if (n < 3) {
    return { coefficient: 0, strength: "none", direction: "positive", metricA: "x", metricB: "y" };
  }

  const sumX = x.slice(0, n).reduce((a, b) => a + b, 0);
  const sumY = y.slice(0, n).reduce((a, b) => a + b, 0);
  const sumXY = x.slice(0, n).reduce((acc, xi, i) => acc + xi * y[i], 0);
  const sumX2 = x.slice(0, n).reduce((a, b) => a + b * b, 0);
  const sumY2 = y.slice(0, n).reduce((a, b) => a + b * b, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) {
    return { coefficient: 0, strength: "none", direction: "positive", metricA: "x", metricB: "y" };
  }

  const r = numerator / denominator;
  const absR = Math.abs(r);

  return {
    coefficient: r,
    strength: absR > 0.7 ? "strong" : absR > 0.4 ? "moderate" : "weak",
    direction: r >= 0 ? "positive" : "negative",
    metricA: "x",
    metricB: "y",
  };
}

export function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const sorted = [...dates].sort().reverse();
  let streak = 1;
  const msPerDay = 86400000;

  for (let i = 1; i < sorted.length; i++) {
    const diff = new Date(sorted[i - 1]).getTime() - new Date(sorted[i]).getTime();
    if (Math.abs(diff - msPerDay) < msPerDay * 0.1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
