import type { SleepWarningInput, ProteinGapInput, WeightPlateauInput, WorkoutSkipInput } from "./rules/inputs";

export type RulePriority = "info" | "warning" | "critical";

export interface RuleResult {
  ruleId: string;
  priority: RulePriority;
  message: string;
  shouldNotify: boolean;
  notificationTitle?: string;
  notificationBody?: string;
  metadata?: Record<string, unknown>;
}

export interface RuleContext {
  sleepWarning?: SleepWarningInput;
  proteinGap?: ProteinGapInput;
  weightPlateau?: WeightPlateauInput;
  workoutSkip?: WorkoutSkipInput;
}
