import type { RuleResult } from "../types";
import type { ProteinGapInput } from "./inputs";

export function evaluateProteinGap(input: ProteinGapInput): RuleResult | null {
  const pctOfTarget = input.currentProteinG / input.targetProteinG;

  if (pctOfTarget < 0.9 && input.timeOfDay > "19:00") {
    const gap = Math.max(0, input.targetProteinG - input.currentProteinG);
    return {
      ruleId: "protein_gap",
      priority: "warning",
      message: `You're ${Math.round(gap)}g short of your ${input.targetProteinG}g protein target. Try eggs, paneer, soy chunks, or a protein shake.`,
      shouldNotify: true,
      notificationTitle: "Protein target behind",
      notificationBody: `You need ${Math.round(gap)}g more protein. Eggs, paneer, or soy chunks would close the gap.`,
      metadata: { gap, suggestedFoods: ["eggs", "paneer", "soy chunks", "tofu", "whey protein"] },
    };
  }

  if (pctOfTarget < 0.7 && input.timeOfDay > "17:00") {
    const gap = Math.max(0, input.targetProteinG - input.currentProteinG);
    return {
      ruleId: "protein_gap",
      priority: "critical",
      message: `You're only at ${Math.round(pctOfTarget * 100)}% of your protein target with ${Math.round(gap)}g remaining. Prioritize protein in your next meal.`,
      shouldNotify: true,
      notificationTitle: "Protein significantly behind",
      notificationBody: `Still ${Math.round(gap)}g protein needed — prioritize it in your next meal.`,
    };
  }

  return null;
}
