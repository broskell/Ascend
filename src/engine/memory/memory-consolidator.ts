import { MemoryStore } from "./memory-store";
import { WorkoutRepo } from "@/db/repositories/fitness-repo";
import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo } from "@/db/repositories/health-repo";
import { HabitRepo, HabitLogRepo } from "@/db/repositories/life-repo";
import { todayDateString, daysAgo } from "@/shared/utils/dates";

export async function consolidateMemories(): Promise<void> {
  await MemoryStore.cleanupStale(0.2, 60);

  // Auto-learn from behavior patterns
  await learnWorkoutPreferences();
  await learnFoodPreferences();
  await learnSleepPatterns();
  await learnSupplementUsage();
  await learnRecurringPatterns();
}

async function learnWorkoutPreferences(): Promise<void> {
  const recentWorkouts = await WorkoutRepo.getRecent(30);
  const completed = recentWorkouts.filter(w => w.completedAt);

  if (completed.length < 5) return;

  // Determine preferred workout times
  const timeSlots = new Map<number, number>();
  for (const w of completed) {
    if (!w.startedAt) continue;
    const hour = new Date(w.startedAt).getHours();
    timeSlots.set(hour, (timeSlots.get(hour) ?? 0) + 1);
  }

  let bestHour = 0, bestCount = 0;
  for (const [h, c] of timeSlots) {
    if (c > bestCount) { bestCount = c; bestHour = h; }
  }

  if (bestCount >= 3) {
    const period = bestHour < 12 ? "morning" : bestHour < 17 ? "afternoon" : "evening";
    await MemoryStore.upsert({
      type: "preference",
      key: "preferred_workout_time",
      value: { hour: bestHour, period, confidence: bestCount / completed.length },
      source: "behavior_pattern",
      confidence: Math.min(0.9, bestCount / completed.length),
    });
  }

  // Detect training consistency
  const workoutDays = [...new Set(completed.map(w => w.completedAt!.split("T")[0]))].sort();
  if (workoutDays.length >= 14) {
    const consistency = workoutDays.length / 14;
    await MemoryStore.upsert({
      type: "pattern",
      key: "workout_consistency",
      value: { rate: consistency },
      source: "behavior_pattern",
      confidence: consistency > 0.7 ? 0.7 : 0.4,
    });
  }
}

async function learnFoodPreferences(): Promise<void> {
  const recentMeals = await import("@/db/repositories/health-repo").then(m => m.MealRepo.getRecent(30));
  if (recentMeals.length < 5) return;

  // Count most-logged foods
  const foodCounts = new Map<string, { count: number; protein: number; calories: number }>();
  for (const meal of recentMeals) {
    const mfs = await MealFoodRepo.getByMeal(meal.id);
    for (const mf of mfs) {
      const food = await FoodRepo.getById(mf.foodId);
      if (food) {
        const existing = foodCounts.get(food.name) ?? { count: 0, protein: 0, calories: 0 };
        foodCounts.set(food.name, {
          count: existing.count + 1,
          protein: food.proteinG,
          calories: food.caloriesPerServing,
        });
      }
    }
  }

  // Top foods
  const sorted = Array.from(foodCounts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5);

  if (sorted.length > 0) {
    await MemoryStore.upsert({
      type: "favorite",
      key: "top_foods",
      value: sorted.map(([name, data]) => ({ name, count: data.count, protein: data.protein })),
      source: "behavior_pattern",
      confidence: 0.8,
    });
  }
}

async function learnSleepPatterns(): Promise<void> {
  const sleepLogs = await SleepRepo.getRecent(14);
  if (sleepLogs.length < 5) return;

  const avgDuration = sleepLogs.reduce((a, s) => a + s.durationMinutes, 0) / sleepLogs.length;
  const avgQuality = sleepLogs.filter(s => s.quality).reduce((a, s) => a + (s.quality ?? 0), 0) /
    Math.max(1, sleepLogs.filter(s => s.quality).length);

  await MemoryStore.upsert({
    type: "pattern",
    key: "sleep_pattern",
    value: { avgDuration: Math.round(avgDuration), avgQuality: Math.round(avgQuality * 10) / 10 },
    source: "behavior_pattern",
    confidence: Math.min(0.8, sleepLogs.length / 14),
  });

  // Detect optimal bedtime
  const bedHours = sleepLogs.map(s => new Date(s.bedTime).getHours());
  const hourCounts = new Map<number, number>();
  for (const h of bedHours) hourCounts.set(h, (hourCounts.get(h) ?? 0) + 1);

  let bestHr = 0, bestCount = 0;
  for (const [h, c] of hourCounts) { if (c > bestCount) { bestCount = c; bestHr = h; } }

  if (bestCount >= 3) {
    await MemoryStore.upsert({
      type: "preference",
      key: "optimal_bedtime",
      value: { hour: bestHr },
      source: "behavior_pattern",
      confidence: Math.min(0.7, bestCount / sleepLogs.length),
    });
  }
}

async function learnSupplementUsage(): Promise<void> {
  const recentCheckIns = await CheckInRepo.getAll(30);
  if (recentCheckIns.length < 5) return;

  const creatineDays = recentCheckIns.filter(c => c.creatineTaken).length;
  const supplementDays = recentCheckIns.filter(c => c.supplementsTaken).length;

  if (creatineDays > recentCheckIns.length * 0.6) {
    await MemoryStore.upsert({
      type: "preference",
      key: "creatine_usage",
      value: { regular: true, compliance: creatineDays / recentCheckIns.length },
      source: "behavior_pattern",
      confidence: 0.8,
    });
  }

  if (supplementDays > recentCheckIns.length * 0.5) {
    await MemoryStore.upsert({
      type: "preference",
      key: "supplement_usage",
      value: { regular: true, compliance: supplementDays / recentCheckIns.length },
      source: "behavior_pattern",
      confidence: 0.7,
    });
  }
}

async function learnRecurringPatterns(): Promise<void> {
  // Detect acne-whey correlation
  const checkIns = await CheckInRepo.getAll(30);
  const preWorkoutChecks = checkIns.filter(c => c.type === "pre_workout");
  if (preWorkoutChecks.length < 3) return;

  let masturbationDays = 0;
  let totalDays = 0;

  for (const c of preWorkoutChecks) {
    totalDays++;
    if (c.preWorkoutMasturbation === "true") masturbationDays++;
  }

  if (totalDays >= 5) {
    const rate = masturbationDays / totalDays;
    await MemoryStore.upsert({
      type: "pattern",
      key: "pre_workout_masturbation_frequency",
      value: { rate, totalDays },
      source: "behavior_pattern",
      confidence: 0.5,
    });
  }

  // Diet-check correlation
  const nightCheckIns = checkIns.filter(c => c.type === "night");
  if (nightCheckIns.length >= 5) {
    const proteinGoalHit = nightCheckIns.filter(c => c.proteinConsumed && c.proteinConsumed > 0).length;
    const proteinRate = proteinGoalHit / nightCheckIns.length;

    await MemoryStore.upsert({
      type: "pattern",
      key: "protein_goal_compliance",
      value: { rate: proteinRate, days: nightCheckIns.length },
      source: "behavior_pattern",
      confidence: Math.min(0.7, nightCheckIns.length / 14),
    });
  }
}
