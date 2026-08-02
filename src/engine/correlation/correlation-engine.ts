import { AnalyticsEngine } from "@/engine/analytics/analytics-engine";
import { SleepRepo, MeasurementRepo, CheckInRepo, MealRepo, MealFoodRepo, FoodRepo } from "@/db/repositories/health-repo";
import { WorkoutRepo, ExerciseSetRepo, WorkoutExerciseRepo } from "@/db/repositories/fitness-repo";
import { MemoryStore } from "@/engine/memory/memory-store";
import type { TrendResult, Correlation } from "@/engine/analytics/types";

export interface CorrelationFinding {
  title: string;
  description: string;
  strength: "strong" | "moderate" | "weak";
  direction: "positive" | "negative";
  metrics: string;
  actionable: string;
}

export const CorrelationEngine = {
  async discoverAll(): Promise<CorrelationFinding[]> {
    const findings: CorrelationFinding[] = [];

    const sleepStrengthFinding = await discoverSleepVsStrength();
    if (sleepStrengthFinding) findings.push(sleepStrengthFinding);

    const proteinWeightFinding = await discoverProteinVsWeight();
    if (proteinWeightFinding) findings.push(proteinWeightFinding);

    const workoutConsistencyProgress = await discoverWorkoutConsistencyVsProgress();
    if (workoutConsistencyProgress) findings.push(workoutConsistencyProgress);

    const moodProductivity = await discoverMoodVsProductivity();
    if (moodProductivity) findings.push(moodProductivity);

    // Record findings in Memory Engine
    for (const f of findings) {
      await MemoryStore.upsert({
        type: "pattern",
        key: `correlation_${f.title.toLowerCase().replace(/ /g, "_")}`,
        value: { strength: f.strength, direction: f.direction },
        source: "analytics_engine",
        confidence: f.strength === "strong" ? 0.8 : f.strength === "moderate" ? 0.5 : 0.3,
      });
    }

    return findings;
  },
};

async function discoverSleepVsStrength(): Promise<CorrelationFinding | null> {
  const sleepLogs = await SleepRepo.getRecent(30);
  const workouts = await WorkoutRepo.getRecent(30);
  const completedWorkouts = workouts.filter(w => w.completedAt);

  if (sleepLogs.length < 7 || completedWorkouts.length < 5) return null;

  const sleepDurations: number[] = [];
  const workoutVolumes: number[] = [];

  for (const w of completedWorkouts) {
    const prevNightSleep = sleepLogs.find(s => {
      const sleepDate = s.createdDate;
      const workoutDate = w.completedAt!.split("T")[0];
      const prev = new Date(workoutDate);
      prev.setDate(prev.getDate() - 1);
      return sleepDate === prev.toISOString().split("T")[0] || sleepDate === workoutDate;
    });

    let volume = 0;
    const wexList = await WorkoutExerciseRepo.getByWorkout(w.id);
    for (const wex of wexList) {
      const sets = await ExerciseSetRepo.getByWorkoutExercise(wex.id);
      for (const s of sets) {
        volume += (s.reps ?? 0) * (s.weightKg ?? 0);
      }
    }

    if (prevNightSleep && volume > 0) {
      sleepDurations.push(prevNightSleep.durationMinutes);
      workoutVolumes.push(volume);
    }
  }

  const correlation = await AnalyticsEngine.getCorrelation(sleepDurations, workoutVolumes, "Sleep Duration", "Workout Volume");
  if (correlation.strength === "none") return null;

  return {
    title: "Sleep vs Workout Performance",
    description: `Your sleep duration ${correlation.direction === "positive" ? "positively" : "negatively"} correlates with workout volume.`,
    strength: correlation.strength,
    direction: correlation.direction,
    metrics: `Correlation: ${correlation.coefficient.toFixed(2)}`,
    actionable: correlation.direction === "positive"
      ? "More sleep is associated with better workout performance. Prioritize 7-8h before training days."
      : "Your performance doesn't strongly depend on sleep. Other factors may matter more.",
  };
}

async function discoverProteinVsWeight(): Promise<CorrelationFinding | null> {
  const allMeasurements = await MeasurementRepo.getAll();
  const measurements = allMeasurements.slice(0, 30).reverse();
  if (measurements.length < 7) return null;

  const proteinData: number[] = [];
  const weightData: number[] = [];

  for (const m of measurements) {
    if (!m.weightKg) continue;

    // Query actual protein intake for the measurement date
    let dateProtein = 0;
    try {
      const dateMeals = await MealRepo.getForDate(m.date);
      for (const meal of dateMeals) {
        const mfs = await MealFoodRepo.getByMeal(meal.id);
        for (const mf of mfs) {
          const food = await FoodRepo.getById(mf.foodId);
          if (food) dateProtein += food.proteinG * mf.servings;
        }
      }
    } catch { /* continue with 0 */ }

    proteinData.push(dateProtein);
    weightData.push(m.weightKg);
  }

  if (proteinData.length < 5) return null;

  const correlation = await AnalyticsEngine.getCorrelation(proteinData, weightData, "Protein Intake", "Body Weight");
  if (correlation.strength === "none" || correlation.strength === "weak") return null;

  return {
    title: "Protein vs Weight Changes",
    description: `Higher protein intake ${correlation.direction === "positive" ? "correlates with" : "does not appear to correlate with"} weight changes.`,
    strength: correlation.strength,
    direction: correlation.direction,
    metrics: `Correlation: ${correlation.coefficient.toFixed(2)}`,
    actionable: "Consistent protein intake is key for muscle growth. Aim for 1.6-2g per kg of bodyweight.",
  };
}

async function discoverWorkoutConsistencyVsProgress(): Promise<CorrelationFinding | null> {
  const workouts = await WorkoutRepo.getRecent(60);
  const completed = workouts.filter(w => w.completedAt);

  if (completed.length < 10) return null;

  // Calculate weekly consistency
  const weeklyData = new Map<string, number>();
  for (const w of completed) {
    const date = new Date(w.completedAt!);
    date.setDate(date.getDate() - date.getDay());
    const weekKey = date.toISOString().split("T")[0];
    weeklyData.set(weekKey, (weeklyData.get(weekKey) ?? 0) + 1);
  }

  const consistency = Array.from(weeklyData.values());
  if (consistency.length < 4) return null;

  // Check if consistency has trended up
  const recentCon = consistency.slice(-4);
  const avg = recentCon.reduce((a, b) => a + b, 0) / 4;

  return {
    title: "Workout Consistency",
    description: `You average ${avg.toFixed(1)} workouts per week over the last 4 weeks.`,
    strength: avg >= 4 ? "strong" : "moderate",
    direction: "positive",
    metrics: `${avg.toFixed(1)} sessions/week (last 4 weeks)`,
    actionable: avg >= 4
      ? "Great consistency! You're on track with your split."
      : "Aim for 4-5 sessions per week to maximize progress.",
  };
}

async function discoverMoodVsProductivity(): Promise<CorrelationFinding | null> {
  const checkIns = await CheckInRepo.getAll(30);
  if (checkIns.length < 7) return null;

  const morningChecks = checkIns.filter(c => c.type === "morning");
  if (morningChecks.length < 5) return null;

  const moodAvg = morningChecks.reduce((a, c) => a + (c.mood ?? 5), 0) / morningChecks.length;
  const energyAvg = morningChecks.reduce((a, c) => a + (c.energy ?? 5), 0) / morningChecks.length;

  return {
    title: "Mood & Energy Trends",
    description: `Your average morning mood is ${moodAvg.toFixed(1)}/10 with ${energyAvg.toFixed(1)}/10 energy over the last ${morningChecks.length} days.`,
    strength: "moderate",
    direction: moodAvg >= 7 ? "positive" : "negative",
    metrics: `Mood: ${moodAvg.toFixed(1)}, Energy: ${energyAvg.toFixed(1)}`,
    actionable: moodAvg < 6
      ? "Low mood may be affecting consistency. Consider adjusting sleep, nutrition, or stress management."
      : "Mood and energy levels are solid — keep up the routine.",
  };
}
