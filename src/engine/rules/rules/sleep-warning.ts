import type { RuleResult } from "../types";
import type { SleepWarningInput } from "./inputs";

export function evaluateSleepWarning(input: SleepWarningInput): RuleResult | null {
  const hoursSlept = input.sleepDurationMinutes / 60;

  if (hoursSlept < 5) {
    return {
      ruleId: "sleep_warning",
      priority: "critical",
      message: `You slept only ${hoursSlept.toFixed(1)}h last night. Consider a lighter workout or rest day today.`,
      shouldNotify: true,
      notificationTitle: "Low sleep detected",
      notificationBody: `Only ${hoursSlept.toFixed(0)}h sleep — consider adjusting today's training intensity.`,
    };
  }

  if (hoursSlept < 6) {
    return {
      ruleId: "sleep_warning",
      priority: "warning",
      message: `You slept ${hoursSlept.toFixed(1)}h — below optimal. Recovery may be compromised.`,
      shouldNotify: false,
    };
  }

  if (hoursSlept < 7 && (input.sleepQuality ?? 3) < 3) {
    return {
      ruleId: "sleep_warning",
      priority: "info",
      message: `Sleep was ${hoursSlept.toFixed(1)}h with low quality. Keep intensity moderate today.`,
      shouldNotify: false,
    };
  }

  return null;
}
