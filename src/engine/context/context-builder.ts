import { classifyIntent, type Intent } from "./intent-classifier";
import { WorkoutRepo, ExerciseRepo } from "@/db/repositories/fitness-repo";
import { MealRepo, MealFoodRepo, FoodRepo, SleepRepo, CheckInRepo, MeasurementRepo } from "@/db/repositories/health-repo";
import { HabitRepo, HabitLogRepo, TaskRepo, GoalRepo } from "@/db/repositories/life-repo";
import { AnalyticsEngine } from "@/engine/analytics/analytics-engine";
import { MemoryStore } from "@/engine/memory/memory-store";
import { evaluateRules } from "@/engine/rules/rule-engine";
import { calculateReadiness } from "@/shared/utils/readiness";
import { todayDateString, getWeekStart } from "@/shared/utils/dates";

export interface CoachContext {
  intent: Intent;
  profile: string;
  todaySnapshot: string;
  memoryBlock: string;
  ruleFlags: string;
  deepContext: string;
  analyticsBlock: string;
}

export async function buildCoachContext(userMessage: string): Promise<CoachContext> {
  const intent = classifyIntent(userMessage);
  const today = todayDateString();

  const [profile, todaySnapshot, memoryBlock, ruleFlags, deepContext, analyticsBlock] = await Promise.all([
    buildProfile(),
    buildTodaySnapshot(today),
    MemoryStore.getContextBlock(300),
    buildRuleFlags(today),
    buildDeepContext(intent, today),
    buildAnalyticsBlock(intent),
  ]);

  return { intent, profile, todaySnapshot, memoryBlock, ruleFlags, deepContext, analyticsBlock };
}

async function buildProfile(): Promise<string> {
  const { UserProfileRepo } = await import("@/db/repositories/fitness-repo");
  const profile = await UserProfileRepo.get();
  const weight = await MeasurementRepo.getLatest();

  const lines = [`Display Name: ${profile?.displayName ?? "Athlete"}`];
  if (profile?.goalWeight) lines.push(`Goal Weight: ${profile.goalWeight}kg`);
  if (weight?.weightKg) lines.push(`Current Weight: ${weight.weightKg}kg`);
  if (profile?.height) lines.push(`Height: ${profile.height}cm`);
  return lines.join("\n");
}

async function buildTodaySnapshot(today: string): Promise<string> {
  const lines: string[] = [];
  const sleep = await SleepRepo.getForDate(today);
  if (sleep) {
    const h = Math.floor(sleep.durationMinutes / 60);
    const m = sleep.durationMinutes % 60;
    lines.push(`Sleep: ${h}h ${m}m (quality: ${sleep.quality ?? "N/A"}/5)`);
  }

  const checkInRow = await CheckInRepo.getForDate(today);
  const checkIn = checkInRow.find(c => c.type === "morning");
  if (checkIn) {
    lines.push(`Mood: ${checkIn.mood}/10, Energy: ${checkIn.energy}/10, Soreness: ${checkIn.soreness}/10`);
    if (checkIn.waterConsumed) lines.push(`Water: ${checkIn.waterConsumed}ml`);
  }

  const meals = await MealRepo.getForDate(today);
  let totalProtein = 0, totalCalories = 0;
  for (const meal of meals) {
    const mfs = await MealFoodRepo.getByMeal(meal.id);
    for (const mf of mfs) {
      const food = await FoodRepo.getById(mf.foodId);
      if (food) {
        totalProtein += food.proteinG * mf.servings;
        totalCalories += food.caloriesPerServing * mf.servings;
      }
    }
  }
  lines.push(`Nutrition: ${Math.round(totalCalories)}kcal, ${Math.round(totalProtein)}g protein`);

  const workout = (await WorkoutRepo.getForDate(today))[0];
  if (workout?.completedAt) {
    lines.push(`Workout: ${workout.name} completed (${Math.floor((workout.durationSeconds ?? 0) / 60)}m)`);
  } else if (workout) {
    lines.push(`Workout: ${workout.name} not completed yet`);
  } else {
    lines.push(`Workout: No workout logged today`);
  }

  return lines.join("\n");
}

async function buildRuleFlags(today: string): Promise<string> {
  const sleep = await SleepRepo.getForDate(today);
  const checkInRow = await CheckInRepo.getForDate(today);
  const checkIn = checkInRow.find(c => c.type === "morning");
  const meals = await MealRepo.getForDate(today);
  let totalProtein = 0;
  for (const meal of meals) {
    const mfs = await MealFoodRepo.getByMeal(meal.id);
    for (const mf of mfs) {
      const food = await FoodRepo.getById(mf.foodId);
      if (food) totalProtein += food.proteinG * mf.servings;
    }
  }

  const results = await evaluateRules({
    sleepWarning: sleep ? { sleepDurationMinutes: sleep.durationMinutes, sleepQuality: sleep.quality ?? undefined } : undefined,
    proteinGap: { currentProteinG: Math.round(totalProtein), targetProteinG: 100, timeOfDay: new Date().toTimeString().slice(0, 5) },
    workoutSkip: { missedConsecutiveWorkouts: 0, totalScheduledThisWeek: 5 },
  });

  if (results.length === 0) return "No active flags.";
  return results.map(r => `[${r.priority.toUpperCase()}] ${r.message}`).join("\n");
}

async function buildDeepContext(intent: Intent, today: string): Promise<string> {
  const lines: string[] = [];

  if (intent === "workout" || intent === "sleep_recovery") {
    const recentWorkouts = await WorkoutRepo.getRecent(7);
    const completed = recentWorkouts.filter(w => w.completedAt);
    lines.push(`Recent workouts (last 7 days): ${completed.length} completed`);
    if (completed.length > 0) {
      const avgDuration = completed.reduce((a, w) => a + (w.durationSeconds ?? 0), 0) / completed.length;
      lines.push(`Avg workout duration: ${Math.floor(avgDuration / 60)}m`);
    }
  }

  if (intent === "sleep_recovery") {
    const sleepLogs = await SleepRepo.getRecent(7);
    if (sleepLogs.length > 0) {
      const avg = sleepLogs.reduce((a, s) => a + s.durationMinutes, 0) / sleepLogs.length;
      lines.push(`7-day avg sleep: ${Math.floor(avg / 60)}h ${Math.round(avg % 60)}m`);
      const analysis = await AnalyticsEngine.getSleepAnalysis(
        sleepLogs.map(s => ({ date: s.createdDate, durationMinutes: s.durationMinutes, quality: s.quality ?? undefined }))
      );
      if (analysis.sleepDebt > 0) lines.push(`Sleep debt: ${analysis.sleepDebt.toFixed(1)} hours`);
    }
  }

  if (intent === "nutrition") {
    const last7Days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const ms = await MealRepo.getForDate(dateStr);
      let p = 0;
      for (const m of ms) {
        const mfs = await MealFoodRepo.getByMeal(m.id);
        for (const mf of mfs) {
          const f = await FoodRepo.getById(mf.foodId);
          if (f) p += f.proteinG * mf.servings;
        }
      }
      last7Days.push({ date: dateStr, protein: Math.round(p) });
    }
    const avgProtein = last7Days.reduce((a, d) => a + d.protein, 0) / 7;
    lines.push(`7-day avg protein: ${Math.round(avgProtein)}g/day`);
    if (avgProtein < 80) lines.push(`Protein consistently below target (100g)`);
  }

  if (intent === "progress") {
    const allMeasurements = await MeasurementRepo.getAll();
    const measurements = allMeasurements.slice(0, 14);
    const weightTrend = await AnalyticsEngine.getWeightTrend(
      measurements.map(m => ({ date: m.date, weightKg: m.weightKg ?? 0 })).filter(w => w.weightKg > 0).reverse()
    );
    if (weightTrend.values.length >= 7) {
      lines.push(`Current weight: ${weightTrend.current}kg (7-day trend: ${weightTrend.direction})`);
      lines.push(`Weekly change rate: ${weightTrend.weeklyRate.toFixed(2)}kg/week`);
    }
  }

  return lines.join("\n");
}

async function buildAnalyticsBlock(intent: Intent): Promise<string> {
  const lines: string[] = [];
  const weekStart = getWeekStart();

  if (intent === "workout") {
      const recentW = await WorkoutRepo.getRecent(30);
      const weekWorkouts = recentW.filter(w => w.completedAt && w.completedAt >= weekStart);
    lines.push(`Workouts this week: ${weekWorkouts.length}`);
  }

  if (intent === "habits") {
    const habits = await HabitRepo.getAll();
    lines.push(`Active habits: ${habits.length}`);
  }

  return lines.join("\n");
}
