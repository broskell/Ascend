import type { RuleResult } from "../types";
import type { WeightPlateauInput } from "./inputs";

export function evaluateWeightPlateau(input: WeightPlateauInput): RuleResult | null {
  if (input.weightsLast14Days.length < 5) return null;

  const recent = input.weightsLast14Days;
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const range = Math.max(...recent) - Math.min(...recent);

  if (range < 0.5 && input.goal === "bulk") {
    return {
      ruleId: "weight_plateau",
      priority: "warning",
      message: `Your weight has been stable at ~${avg.toFixed(1)}kg for 2 weeks. Consider increasing calories by 200-300 to restart growth.`,
      shouldNotify: true,
      notificationTitle: "Weight plateau detected",
      notificationBody: `Weight unchanged for 2 weeks — try adding 200-300 calories daily.`,
      metadata: { averageWeight: avg, suggestedAdjustment: "+200-300 calories" },
    };
  }

  if (range < 0.5 && input.goal === "cut") {
    return {
      ruleId: "weight_plateau",
      priority: "info",
      message: `Weight has plateaued at ${avg.toFixed(1)}kg during your cut. Consider a small calorie reduction or increasing cardio.`,
      shouldNotify: false,
    };
  }

  return null;
}
