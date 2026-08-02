export interface TrendResult {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  direction: "up" | "down" | "stable";
  values: number[];
  labels: string[];
}

export interface Correlation {
  coefficient: number;
  strength: "strong" | "moderate" | "weak" | "none";
  direction: "positive" | "negative";
  metricA: string;
  metricB: string;
}

export interface PROverview {
  exerciseId: string;
  exerciseName: string;
  currentPR: number;
  previousPR: number;
  date: string;
}

export interface AdherenceResult {
  period: string;
  percentage: number;
  daysOnTarget: number;
  totalDays: number;
}
