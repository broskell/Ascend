import type { RuleResult } from "../types";
import type { WorkoutSkipInput } from "./inputs";

export function evaluateWorkoutSkip(input: WorkoutSkipInput): RuleResult | null {
  if (input.missedConsecutiveWorkouts >= 3) {
    return {
      ruleId: "workout_skip",
      priority: "warning",
      message: `You've missed ${input.missedConsecutiveWorkouts} workouts in a row. Everything okay? Want to adjust your split or intensity?`,
      shouldNotify: true,
      notificationTitle: "Missed workouts",
      notificationBody: `You've skipped ${input.missedConsecutiveWorkouts} sessions — want to adjust your plan?`,
    };
  }

  if (input.missedConsecutiveWorkouts >= 2) {
    return {
      ruleId: "workout_skip",
      priority: "info",
      message: `You've missed ${input.missedConsecutiveWorkouts} workouts. Consider a lighter session to get back into rhythm.`,
      shouldNotify: true,
      notificationTitle: "Getting back to it",
      notificationBody: `A lighter session today could help you get back into your routine.`,
    };
  }

  return null;
}
