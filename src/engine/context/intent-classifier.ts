export type Intent =
  | "nutrition"
  | "workout"
  | "sleep_recovery"
  | "progress"
  | "habits"
  | "planning"
  | "general";

const INTENT_PATTERNS: Record<Intent, RegExp[]> = {
  nutrition: [
    /food|meal|eat|protein|macro|calorie|diet|whey|chicken|egg|paneer|soy|tofu|carbs|fat|fiber|snack/i,
  ],
  workout: [
    /workout|gym|lift|exercise|bench|squat|deadlift|rep|set|train|push|pull|leg|pr|deload|volume|intensity/i,
  ],
  sleep_recovery: [
    /sleep|tired|recover|rest|fatigue|energy|sore|recovery|nap/i,
  ],
  progress: [
    /weight|scale|measure|progress|trend|change|gain|lose|improve|strength|plateau/i,
  ],
  habits: [
    /habit|streak|routine|consistent|skip|miss|meditation|reading|stretch|creatine/i,
  ],
  planning: [
    /plan|schedule|tomorrow|next|upcoming|task|remind|goal|target/i,
  ],
  general: [/.*/],
};

export function classifyIntent(message: string): Intent {
  const lower = message.toLowerCase();
  let bestIntent: Intent = "general";
  let bestScore = 0;

  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    const score = patterns.reduce((s, p) => s + (p.test(lower) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestIntent = intent as Intent;
    }
  }

  return bestIntent;
}
