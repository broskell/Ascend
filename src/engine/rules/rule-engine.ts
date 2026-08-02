import type { RuleContext, RuleResult } from "./types";
import { evaluateSleepWarning } from "./rules/sleep-warning";
import { evaluateProteinGap } from "./rules/protein-gap";
import { evaluateWeightPlateau } from "./rules/weight-plateau";
import { evaluateWorkoutSkip } from "./rules/workout-skip";

const PRIORITY_ORDER = { critical: 0, warning: 1, info: 2 } as const;

function sortByPriority(results: RuleResult[]): RuleResult[] {
  return results.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
}

export async function evaluateRules(context: RuleContext): Promise<RuleResult[]> {
  const results: RuleResult[] = [];

  if (context.sleepWarning) {
    const r = evaluateSleepWarning(context.sleepWarning);
    if (r) results.push(r);
  }

  if (context.proteinGap) {
    const r = evaluateProteinGap(context.proteinGap);
    if (r) results.push(r);
  }

  if (context.weightPlateau) {
    const r = evaluateWeightPlateau(context.weightPlateau);
    if (r) results.push(r);
  }

  if (context.workoutSkip) {
    const r = evaluateWorkoutSkip(context.workoutSkip);
    if (r) results.push(r);
  }

  return sortByPriority(results);
}

export type { RuleContext, RuleResult };
export { PRIORITY_ORDER };
