export interface SleepWarningInput {
  sleepDurationMinutes: number;
  sleepQuality?: number;
}

export interface ProteinGapInput {
  currentProteinG: number;
  targetProteinG: number;
  timeOfDay: string; // HH:mm
}

export interface WeightPlateauInput {
  currentWeightKg: number;
  weightsLast14Days: number[];
  goal: "bulk" | "cut" | "maintain";
}

export interface WorkoutSkipInput {
  missedConsecutiveWorkouts: number;
  totalScheduledThisWeek: number;
}
