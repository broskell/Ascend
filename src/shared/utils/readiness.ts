export interface ReadinessInput {
  sleepDurationMinutes: number;
  sleepQuality: number; // 1-5
  hydrationMl: number;
  hydrationTargetMl: number;
  proteinG: number;
  proteinTargetG: number;
  mood: number; // 1-10
  energy: number; // 1-10
  stress: number; // 1-10 (inverted)
  soreness: number; // 1-10 (inverted)
  previousWorkoutIntensity?: number; // 1-10 (inverted)
}

export function calculateReadiness(input: ReadinessInput): {
  score: number;
  color: "green" | "yellow" | "red";
  breakdown: { label: string; score: number; weight: number }[];
} {
  const breakdown = [
    {
      label: "Sleep Duration",
      score: Math.min(100, (input.sleepDurationMinutes / 480) * 100),
      weight: 0.25,
    },
    {
      label: "Sleep Quality",
      score: (input.sleepQuality / 5) * 100,
      weight: 0.15,
    },
    {
      label: "Hydration",
      score: Math.min(100, (input.hydrationMl / input.hydrationTargetMl) * 100),
      weight: 0.1,
    },
    {
      label: "Nutrition (Protein)",
      score: Math.min(100, (input.proteinG / input.proteinTargetG) * 100),
      weight: 0.15,
    },
    {
      label: "Mood",
      score: (input.mood / 10) * 100,
      weight: 0.1,
    },
    {
      label: "Energy",
      score: (input.energy / 10) * 100,
      weight: 0.1,
    },
    {
      label: "Stress",
      score: ((10 - input.stress) / 10) * 100,
      weight: 0.05,
    },
    {
      label: "Soreness",
      score: ((10 - input.soreness) / 10) * 100,
      weight: 0.1,
    },
  ];

  const score = Math.round(breakdown.reduce((sum, item) => sum + item.score * item.weight, 0));

  let color: "green" | "yellow" | "red" = "green";
  if (score < 50) color = "red";
  else if (score < 75) color = "yellow";

  return { score, color, breakdown };
}
